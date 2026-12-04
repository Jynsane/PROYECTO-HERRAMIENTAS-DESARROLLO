(function (root) {
  'use strict';

  const REVIEWS_KEY = 'ferremax_reviews_v1';

  function createReviewStore(storage) {
    function list() {
      const raw = storage.getItem(REVIEWS_KEY);
      if (!raw) return [];
      const reviews = JSON.parse(raw);
      if (!Array.isArray(reviews)) throw new Error('El almacenamiento de reseñas no tiene un formato válido.');
      return reviews;
    }

    function add(review) {
      if (!review || typeof review.author !== 'string' || typeof review.productName !== 'string' ||
        typeof review.message !== 'string' || typeof review.createdAt !== 'string') {
        throw new TypeError('La reseña no tiene los datos requeridos.');
      }

      const reviews = list();
      const duplicate = reviews.some(existing => {
        if (!existing || String(existing.productId) !== String(review.productId)) return false;
        if (review.authorEmail && existing.authorEmail) {
          return String(existing.authorEmail).toLowerCase() === String(review.authorEmail).toLowerCase();
        }
        return existing.author === review.author;
      });
      if (duplicate) throw new Error('Ya publicaste una reseña para este producto con esta cuenta.');
      reviews.unshift(review);
      storage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
      return reviews;
    }

    function remove(id) {
      if (id === null || id === undefined || String(id).trim() === '') {
        throw new TypeError('La reseña seleccionada no tiene un identificador válido.');
      }
      const reviews = list();
      const remaining = reviews.filter(review => String(review.id) !== String(id));
      if (remaining.length === reviews.length) return false;
      storage.setItem(REVIEWS_KEY, JSON.stringify(remaining));
      return true;
    }

    function reply(id, response) {
      if (id === null || id === undefined || String(id).trim() === '') {
        throw new TypeError('La reseña seleccionada no tiene un identificador válido.');
      }
      if (!response || typeof response.message !== 'string' || !response.message.trim() ||
        typeof response.author !== 'string' || !response.author.trim() ||
        typeof response.createdAt !== 'string') {
        throw new TypeError('Escribe una respuesta para la reseña.');
      }

      const reviews = list();
      const review = reviews.find(item => String(item.id) === String(id));
      if (!review) throw new Error('No se encontró la reseña seleccionada.');
      review.reply = {
        author: response.author.trim(),
        authorEmail: String(response.authorEmail || ''),
        message: response.message.trim(),
        createdAt: response.createdAt
      };
      storage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
      return review;
    }

    return { list, add, remove, reply };
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[character]));
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createReviewStore, escapeHTML, REVIEWS_KEY };
    return;
  }

  const remote = root.FerreData.configured;
  root.FerreReviewsStore = remote ? root.FerreData.reviews : createReviewStore(root.localStorage);

  document.addEventListener('DOMContentLoaded', async () => {
    const auth = root.FerreAuth;
    const catalog = root.FerreMaxCatalog;
    const formSection = document.getElementById('reviewFormSection');
    const loginPrompt = document.getElementById('reviewLoginPrompt');
    const form = document.getElementById('reviewForm');
    const productField = document.getElementById('reviewProduct');
    const messageField = document.getElementById('reviewMessage');
    const characterCount = document.getElementById('reviewCharacterCount');
    const ratingField = document.getElementById('reviewRating');
    const ratingValue = document.getElementById('reviewRatingValue');
    const imageField = document.getElementById('reviewImage');
    const imagePreview = document.getElementById('reviewImagePreview');
    const imagePreviewImg = document.getElementById('reviewImagePreviewImg');
    const removeImageButton = document.getElementById('removeReviewImage');
    const alertBox = document.getElementById('reviewAlert');
    const reviewList = document.getElementById('reviewList');
    const reviewCount = document.getElementById('reviewCount');
    if (!form || !reviewList || !reviewCount) return;
    await Promise.all([auth.ready, catalog.ready]);
    const store = root.FerreReviewsStore;
    const session = auth && auth.getSession();
    const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const maxImageBytes = 5 * 1024 * 1024;
    const maxImageDimension = 1000;
    const maxStoredImageLength = 500000;
    let selectedImage = null;
    let selectedRating = null;

    if (session) {
      formSection.hidden = false;
      loginPrompt.hidden = true;
    }

    function showAlert(message, type) {
      alertBox.textContent = message;
      alertBox.className = 'auth-alert auth-alert-' + type;
      alertBox.hidden = false;
    }

    function isSafeImage(dataUrl) {
      return typeof dataUrl === 'string' && /^data:image\/(?:webp|jpeg|png);base64,/i.test(dataUrl);
    }

    function formatDate(value) {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return 'Fecha no disponible';
      return date.toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });
    }

    async function renderReviews() {
      let reviews;
      try {
        reviews = await store.list();
      } catch {
        reviewList.innerHTML = '<p class="review-empty">No se pudieron leer las reseñas guardadas en este navegador.</p>';
        reviewCount.textContent = 'Reseñas no disponibles';
        return;
      }

      reviewCount.textContent = reviews.length + (reviews.length === 1 ? ' reseña' : ' reseñas');
      if (reviews.length === 0) {
        reviewList.innerHTML = '<p class="review-empty">Todavía no hay reseñas. ¡Sé la primera persona en compartir su experiencia!</p>';
        return;
      }

      reviews.sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt));
      reviewList.innerHTML = reviews.map(review => {
        const image = isSafeImage(review.image)
          ? `<img class="review-card-image" src="${escapeHTML(review.image)}" alt="Imagen adjunta a la reseña de ${escapeHTML(review.productName)}" loading="lazy">`
          : '';
        const message = escapeHTML(review.message).replace(/\r?\n/g, '<br>');
        const rating = Number(review.rating);
        const ratingLabel = review.rating !== null && review.rating !== '' &&
          Number.isFinite(rating) && rating >= 0 && rating <= 5
          ? `<span class="review-card-rating" aria-label="${rating} de 5 estrellas">${'⭐'.repeat(rating)} ${rating}/5</span>`
          : '<span class="review-card-rating">Sin calificación</span>';
        const reply = review.reply && typeof review.reply.message === 'string'
          ? `<div class="review-admin-reply"><strong>Respuesta de ${escapeHTML(review.reply.author || 'FerreMax')}</strong><p>${escapeHTML(review.reply.message).replace(/\r?\n/g, '<br>')}</p></div>`
          : '';
        return `
          <article class="review-card">
            <div class="review-card-heading">
              <div>
                <strong>${escapeHTML(review.author || 'Cliente FerreMax')}</strong>
                <span class="review-product-tag">${escapeHTML(review.productName || 'Producto')}</span>
                ${ratingLabel}
              </div>
              <time datetime="${escapeHTML(review.createdAt || '')}">${escapeHTML(formatDate(review.createdAt))}</time>
            </div>
            <p class="review-card-message">${message}</p>
            ${image}
            ${reply}
          </article>`;
      }).join('');
    }

    function loadProducts() {
      if (!catalog || !productField) {
        showAlert('No fue posible cargar el catálogo de productos.', 'error');
        return;
      }

      const products = catalog.get();
      products.forEach(product => {
        const option = document.createElement('option');
        option.value = String(product.id);
        option.textContent = product.name;
        productField.appendChild(option);
      });

      if (products.length === 0) {
        productField.disabled = true;
        showAlert('No hay productos disponibles para reseñar.', 'info');
      }
    }

    function clearSelectedImage() {
      selectedImage = null;
      imageField.value = '';
      imagePreviewImg.removeAttribute('src');
      imagePreview.hidden = true;
    }

    function optimizeImage(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
        reader.onload = () => {
          const image = new Image();
          image.onerror = () => reject(new Error('El archivo seleccionado no es una imagen válida.'));
          image.onload = () => {
            const scale = Math.min(1, maxImageDimension / Math.max(image.width, image.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.width * scale));
            canvas.height = Math.max(1, Math.round(image.height * scale));
            const context = canvas.getContext('2d');
            if (!context) {
              reject(new Error('No se pudo procesar la imagen en este navegador.'));
              return;
            }

            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            let dataUrl = canvas.toDataURL('image/webp', 0.75);
            if (!dataUrl.startsWith('data:image/webp,')) {
              dataUrl = canvas.toDataURL('image/jpeg', 0.75);
            }
            if (dataUrl.length > maxStoredImageLength) {
              reject(new Error('La imagen sigue siendo demasiado pesada. Elige otra imagen más pequeña.'));
              return;
            }
            resolve(dataUrl);
          };
          image.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });
    }

    messageField.addEventListener('input', () => {
      characterCount.textContent = String(messageField.value.length);
    });

    ratingField.addEventListener('click', event => {
      const button = event.target.closest('[data-rating]');
      if (!button) return;
      selectedRating = Number(button.dataset.rating);
      ratingField.querySelectorAll('[data-rating]').forEach(option => {
        const value = Number(option.dataset.rating);
        const selected = value === selectedRating;
        option.setAttribute('aria-pressed', String(selected));
        option.classList.toggle('is-selected', selected);
        if (value > 0) option.classList.toggle('is-filled', value <= selectedRating);
      });
      ratingValue.textContent = selectedRating + ' de 5 estrellas';
    });

    imageField.addEventListener('change', async () => {
      const file = imageField.files[0];
      if (!file) return;

      if (!allowedImageTypes.has(file.type)) {
        clearSelectedImage();
        showAlert('Selecciona una imagen JPG, PNG o WebP.', 'error');
        return;
      }
      if (file.size > maxImageBytes) {
        clearSelectedImage();
        showAlert('La imagen debe pesar 5 MB o menos.', 'error');
        return;
      }

      try {
        selectedImage = await optimizeImage(file);
        imagePreviewImg.src = selectedImage;
        imagePreview.hidden = false;
        alertBox.hidden = true;
      } catch (error) {
        clearSelectedImage();
        showAlert(error.message, 'error');
      }
    });

    removeImageButton.addEventListener('click', clearSelectedImage);

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const activeSession = auth && auth.getSession();
      if (!activeSession) {
        showAlert('Inicia sesión para publicar una reseña.', 'error');
        loginPrompt.hidden = false;
        formSection.hidden = true;
        return;
      }

      const product = catalog.get().find(item => String(item.id) === productField.value);
      const message = messageField.value.trim();
      if (!product) {
        showAlert('Selecciona un producto del catálogo.', 'error');
        return;
      }
      if (message.length < 10) {
        showAlert('La reseña debe tener al menos 10 caracteres.', 'error');
        messageField.focus();
        return;
      }
      if (selectedRating === null) {
        showAlert('Selecciona una calificación de 0 a 5 estrellas.', 'error');
        ratingField.querySelector('button').focus();
        return;
      }

      const review = {
        id: Date.now() + '-' + Math.random().toString(36).slice(2),
        author: activeSession.name,
        authorEmail: activeSession.email,
        productId: product.id,
        productName: product.name,
        message,
        rating: selectedRating,
        image: selectedImage,
        createdAt: new Date().toISOString()
      };

      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      try {
        await store.add(review);
        await renderReviews();
        form.reset();
        characterCount.textContent = '0';
        selectedRating = null;
        ratingField.querySelectorAll('[data-rating]').forEach(option => {
          option.setAttribute('aria-pressed', 'false');
          option.classList.remove('is-selected');
          option.classList.remove('is-filled');
        });
        ratingValue.textContent = 'Selecciona de 0 a 5 estrellas';
        clearSelectedImage();
        showAlert(remote ? 'Tu reseña se publicó.' : 'Tu reseña se publicó en este navegador.', 'success');
        root.dispatchEvent(new Event('ferremax:reviews-updated'));
      } catch (error) {
        const quotaExceeded = error && (
          error.name === 'QuotaExceededError' ||
          error.name === 'NS_ERROR_DOM_QUOTA_REACHED'
        );
        showAlert(
          quotaExceeded
            ? 'El almacenamiento del navegador está lleno. Quita una imagen o reseña antes de volver a publicar.'
            : 'No se pudo guardar la reseña: ' + (error.message || 'error de almacenamiento.'),
          'error'
        );
      } finally {
        submit.disabled = false;
      }
    });

    loadProducts();
    renderReviews();
    if (catalog.getError()) showAlert('No se pudieron cargar los productos. ' + catalog.getError().message, 'error');
    root.addEventListener('storage', event => {
      if (!remote && event.key === REVIEWS_KEY) renderReviews();
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
