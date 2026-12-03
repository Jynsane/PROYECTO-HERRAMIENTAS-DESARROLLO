/**
 * FerreMax - Ferretería y Construcción
 * Panel de Administración: gestión de productos del catálogo y de usuarios
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const auth = window.FerreAuth;
  const catalog = window.FerreMaxCatalog;
  if (!auth.isAdmin() || !catalog) return;
  const reviewStore = window.FerreReviewsStore;

  const CATEGORY_LABELS = {
    herramientas: 'Herramientas',
    construccion: 'Construcción',
    electricidad: 'Electricidad',
    plomeria: 'Plomería',
    pintura: 'Pintura',
    seguridad: 'Seguridad'
  };
  const DEFAULT_IMG = 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80';

  const alertBox = document.getElementById('adminAlert');
  const form = document.getElementById('formProducto');
  const fields = {
    id: document.getElementById('prodId'),
    name: document.getElementById('prodNombre'),
    category: document.getElementById('prodCategoria'),
    price: document.getElementById('prodPrecio'),
    img: document.getElementById('prodImagen'),
    desc: document.getElementById('prodDescripcion'),
    tags: document.getElementById('prodEtiquetas')
  };
  const btnGuardar = document.getElementById('btnGuardarProducto');
  const btnCancelar = document.getElementById('btnCancelarEdicion');
  const formCategory = document.getElementById('formCategoria');
  const categoryName = document.getElementById('nuevaCategoria');
  const categoryList = document.getElementById('adminCategoryList');

  document.getElementById('adminNombre').textContent = auth.getSession().name.split(' ')[0];

  function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  let alertTimer;
  function showAlert(message, type = 'success') {
    alertBox.textContent = message;
    alertBox.className = 'auth-alert auth-alert-' + type;
    alertBox.hidden = false;
    clearTimeout(alertTimer);
    alertTimer = setTimeout(() => { alertBox.hidden = true; }, 3500);
  }

  function saveProducts(products) {
    localStorage.setItem(catalog.KEY, JSON.stringify(products));
    window.dispatchEvent(new Event('ferremax:catalog-updated'));
  }

  function getCategoryLabels() {
    return new Map(catalog.getCategories().map(category => [category.id, category.label]));
  }

  function renderCategoryOptions(selectedId) {
    const categories = catalog.getCategories();
    fields.category.innerHTML = categories.map(category => `
      <option value="${escapeHTML(category.id)}">${escapeHTML(category.label)}</option>
    `).join('');
    if (selectedId && !categories.some(category => category.id === selectedId)) {
      const option = document.createElement('option');
      option.value = selectedId;
      option.textContent = selectedId;
      fields.category.appendChild(option);
    }
    if (selectedId) fields.category.value = selectedId;
  }

  function renderCategories() {
    const categories = catalog.getCategories();
    categoryList.innerHTML = categories.map(category => `
      <span class="admin-category-chip">${escapeHTML(category.label)}</span>
    `).join('');
    renderCategoryOptions(fields.category.value);
  }

  // ==========================================================================
  // RESUMEN
  // ==========================================================================
  function renderStats() {
    const products = catalog.get();
    const users = auth.listUsers();
    document.getElementById('statProductos').textContent = products.length;
    document.getElementById('statCategorias').textContent = catalog.getCategories().length;
    document.getElementById('statUsuarios').textContent = users.length;
    document.getElementById('statAdmins').textContent = users.filter(u => u.role === auth.ROLES.ADMIN).length;
  }

  // ==========================================================================
  // PRODUCTOS
  // ==========================================================================
  function renderProducts() {
    const tbody = document.getElementById('tablaProductos');
    const categoryLabels = getCategoryLabels();
    tbody.innerHTML = catalog.get().map(p => `
      <tr>
        <td>
          <div class="admin-product">
            <img src="${escapeHTML(p.img || DEFAULT_IMG)}" alt="" loading="lazy">
            <div>
              <strong>${escapeHTML(p.name)}</strong>
              <span>${escapeHTML(p.desc || '')}</span>
            </div>
          </div>
        </td>
        <td><span class="category-pill">${escapeHTML(categoryLabels.get(p.category) || CATEGORY_LABELS[p.category] || p.category)}</span></td>
        <td>${Array.isArray(p.tags) ? p.tags.map(tag => `<span class="admin-tag">${escapeHTML(tag)}</span>`).join(' ') : '—'}</td>
        <td class="admin-price">S/. ${Number(p.price).toFixed(2)}</td>
        <td class="admin-actions">
          <button type="button" class="admin-btn" data-edit="${p.id}">Editar</button>
          <button type="button" class="admin-btn admin-btn-danger" data-delete="${p.id}">Eliminar</button>
        </td>
      </tr>`).join('');
  }

  function resetForm() {
    form.reset();
    fields.id.value = '';
    fields.tags.value = '';
    btnGuardar.textContent = 'Agregar producto';
    btnCancelar.hidden = true;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const price = parseFloat(fields.price.value);
    const name = fields.name.value.trim();
    const desc = fields.desc.value.trim();

    if (!name || !desc || !(price > 0)) {
      showAlert('Completa nombre, descripción y un precio mayor a 0.', 'error');
      return;
    }

    const products = catalog.get();
    const data = {
      name,
      category: fields.category.value,
      price: Math.round(price * 100) / 100,
      desc,
      tags: fields.tags.value.split(',').map(tag => tag.trim()).filter(Boolean),
      img: fields.img.value.trim() || DEFAULT_IMG
    };

    if (fields.id.value) {
      const product = products.find(p => String(p.id) === fields.id.value);
      if (product) Object.assign(product, data);
      showAlert(`Producto "${name}" actualizado.`);
    } else {
      const nextId = products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
      products.push({ id: nextId, ...data });
      showAlert(`Producto "${name}" agregado al catálogo.`);
    }

    saveProducts(products);
    resetForm();
    renderProducts();
    renderStats();
  });

  btnCancelar.addEventListener('click', resetForm);

  formCategory.addEventListener('submit', event => {
    event.preventDefault();
    try {
      catalog.addCategory(categoryName.value);
      categoryName.value = '';
      renderCategories();
      renderStats();
      showAlert('Categoría agregada al catálogo.');
      window.dispatchEvent(new Event('ferremax:catalog-updated'));
    } catch (error) {
      showAlert(error.message || 'No se pudo agregar la categoría.', 'error');
    }
  });

  document.getElementById('tablaProductos').addEventListener('click', (e) => {
    const editId = e.target.dataset.edit;
    const deleteId = e.target.dataset.delete;
    const products = catalog.get();

    if (editId) {
      const p = products.find(item => String(item.id) === editId);
      if (!p) return;
      fields.id.value = p.id;
      fields.name.value = p.name;
      fields.category.value = p.category;
      fields.price.value = p.price;
      fields.img.value = p.img || '';
      fields.desc.value = p.desc || '';
      fields.tags.value = Array.isArray(p.tags) ? p.tags.join(', ') : '';
      renderCategoryOptions(p.category);
      btnGuardar.textContent = 'Guardar cambios';
      btnCancelar.hidden = false;
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (deleteId) {
      const p = products.find(item => String(item.id) === deleteId);
      if (!p || !confirm(`¿Eliminar "${p.name}" del catálogo?`)) return;
      saveProducts(products.filter(item => String(item.id) !== deleteId));
      showAlert(`Producto "${p.name}" eliminado.`);
      renderProducts();
      renderStats();
    }
  });

  document.getElementById('btnRestaurarCatalogo').addEventListener('click', () => {
    if (!confirm('¿Restaurar el catálogo original? Se perderán los cambios realizados.')) return;
    catalog.reset();
    resetForm();
    renderProducts();
    renderCategories();
    renderStats();
    showAlert('Catálogo restaurado.');
  });

  // ==========================================================================
  // USUARIOS
  // ==========================================================================
  function renderUsers() {
    const current = auth.getSession().email;
    document.getElementById('tablaUsuarios').innerHTML = auth.listUsers().map(u => `
      <tr>
        <td><strong>${escapeHTML(u.name)}</strong>${u.email === current ? ' <span class="you-tag">(tú)</span>' : ''}</td>
        <td>${escapeHTML(u.email)}</td>
        <td>
          <select class="styled-select admin-role-select" data-email="${escapeHTML(u.email)}">
            <option value="cliente" ${u.role === 'cliente' ? 'selected' : ''}>Cliente</option>
            <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Administrador</option>
          </select>
        </td>
        <td class="admin-actions">
          ${u.email === current ? '' : `<button type="button" class="admin-btn admin-btn-danger" data-user-delete="${escapeHTML(u.email)}">Eliminar</button>`}
        </td>
      </tr>`).join('');
  }

  function renderReviews() {
    const list = document.getElementById('adminReviewList');
    const count = document.getElementById('adminReviewCount');
    let reviews;
    try {
      reviews = reviewStore.list();
    } catch (error) {
      list.innerHTML = '';
      count.textContent = 'Reseñas no disponibles';
      showAlert('No se pudieron cargar las reseñas: ' + error.message, 'error');
      return;
    }

    count.textContent = reviews.length + (reviews.length === 1 ? ' reseña' : ' reseñas');
    if (reviews.length === 0) {
      list.innerHTML = '<p class="review-empty">Todavía no hay reseñas.</p>';
      return;
    }

    function formatReviewDate(value) {
      const date = new Date(value);
      return Number.isNaN(date.getTime())
        ? 'Fecha no disponible'
        : date.toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });
    }

    list.innerHTML = reviews.map(review => {
      const rating = Number(review.rating);
      const ratingText = review.rating !== null && review.rating !== '' &&
        Number.isFinite(rating) && rating >= 0 && rating <= 5
        ? `${'⭐'.repeat(rating)} ${rating}/5`
        : 'Sin calificación';
      const reply = review.reply && typeof review.reply.message === 'string'
        ? `<div class="review-admin-reply"><strong>Respuesta guardada por ${escapeHTML(review.reply.author)}</strong>
            <p>${escapeHTML(review.reply.message).replace(/\r?\n/g, '<br>')}</p></div>`
        : '';
      const image = typeof review.image === 'string' &&
        /^data:image\/(?:webp|jpeg|png);base64,/i.test(review.image)
        ? `<img class="admin-review-image" src="${escapeHTML(review.image)}" alt="Imagen adjunta a la reseña" loading="lazy">`
        : '';
      return `
        <article class="admin-review-card">
          <div class="admin-review-heading">
            <div>
              <strong>${escapeHTML(review.author || 'Cliente FerreMax')}</strong>
              <span class="review-product-tag">${escapeHTML(review.productName || 'Producto')}</span>
              <span class="review-card-rating">${ratingText}</span>
            </div>
            <time datetime="${escapeHTML(review.createdAt || '')}">${escapeHTML(formatReviewDate(review.createdAt))}</time>
          </div>
          <p class="review-card-message">${escapeHTML(review.message || '').replace(/\r?\n/g, '<br>')}</p>
          ${image}
          ${reply}
          <form class="admin-review-reply-form" data-review-id="${escapeHTML(review.id)}">
            <label for="reply-${escapeHTML(review.id)}">${review.reply ? 'Editar respuesta' : 'Responder al comentario'}</label>
            <textarea id="reply-${escapeHTML(review.id)}" name="reply" rows="3" maxlength="600" required
              placeholder="Escribe una respuesta para el cliente">${escapeHTML(review.reply ? review.reply.message : '')}</textarea>
            <div class="admin-review-actions">
              <button type="submit" class="btn btn-primary">${review.reply ? 'Guardar respuesta' : 'Publicar respuesta'}</button>
              <button type="button" class="admin-btn admin-btn-danger" data-review-delete="${escapeHTML(review.id)}">Eliminar reseña</button>
            </div>
          </form>
        </article>`;
    }).join('');
  }

  const adminReviewList = document.getElementById('adminReviewList');
  adminReviewList.addEventListener('submit', event => {
    const formElement = event.target.closest('.admin-review-reply-form');
    if (!formElement) return;
    event.preventDefault();
    if (!auth.isAdmin()) {
      showAlert('Solo un administrador puede responder reseñas.', 'error');
      return;
    }

    try {
      const session = auth.getSession();
      reviewStore.reply(formElement.dataset.reviewId, {
        author: session.name,
        authorEmail: session.email,
        message: formElement.elements.reply.value,
        createdAt: new Date().toISOString()
      });
      renderReviews();
      showAlert('La respuesta se guardó en este navegador.');
    } catch (error) {
      showAlert('No se pudo guardar la respuesta: ' + error.message, 'error');
    }
  });

  adminReviewList.addEventListener('click', event => {
    const button = event.target.closest('[data-review-delete]');
    if (!button) return;
    if (!auth.isAdmin()) {
      showAlert('Solo un administrador puede eliminar reseñas.', 'error');
      return;
    }
    if (!confirm('¿Seguro que quieres eliminar esta reseña y su respuesta?')) return;
    try {
      if (!reviewStore.remove(button.dataset.reviewDelete)) {
        showAlert('La reseña ya no existe.', 'error');
        renderReviews();
        return;
      }
      renderReviews();
      showAlert('La reseña se eliminó de este navegador.');
    } catch (error) {
      showAlert('No se pudo eliminar la reseña: ' + error.message, 'error');
    }
  });

  const tablaUsuarios = document.getElementById('tablaUsuarios');

  tablaUsuarios.addEventListener('change', (e) => {
    if (!e.target.matches('.admin-role-select')) return;
    const result = auth.setRole(e.target.dataset.email, e.target.value);
    showAlert(result.ok ? 'Rol actualizado.' : result.error, result.ok ? 'success' : 'error');

    // Si el admin se quitó su propio rol, ya no puede seguir en el panel
    if (result.ok && !auth.isAdmin()) {
      location.replace('index.html');
      return;
    }
    renderUsers();
    renderStats();
    renderReviews();
  });

  tablaUsuarios.addEventListener('click', (e) => {
    const email = e.target.dataset.userDelete;
    if (!email || !confirm(`¿Eliminar la cuenta ${email}?`)) return;
    const result = auth.deleteUser(email);
    showAlert(result.ok ? 'Usuario eliminado.' : result.error, result.ok ? 'success' : 'error');
    renderUsers();
    renderStats();
  });

  renderProducts();
  renderCategories();
  renderUsers();
  renderStats();
});
