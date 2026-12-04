(function (root) {
  'use strict';

  const RETURNS_KEY = 'ferremax_return_requests_v1';

  function createReturnStore(storage) {
    function list() {
      const raw = storage.getItem(RETURNS_KEY);
      if (!raw) return [];
      const requests = JSON.parse(raw);
      if (!Array.isArray(requests)) throw new Error('Las solicitudes guardadas no tienen un formato válido.');
      return requests;
    }

    function add(request) {
      if (!request || !['objectId', 'reason', 'user', 'phone', 'createdAt']
        .every(field => typeof request[field] === 'string' && request[field].trim())) {
        throw new TypeError('Completa todos los datos de la solicitud de devolución.');
      }
      const requests = list();
      requests.unshift(request);
      storage.setItem(RETURNS_KEY, JSON.stringify(requests));
      return requests;
    }

    return { list, add };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createReturnStore, RETURNS_KEY };
    return;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const form = document.getElementById('returnForm');
    const alertBox = document.getElementById('returnAlert');
    const store = createReturnStore(root.localStorage);
    const data = root.FerreData;
    await root.FerreAuth.ready;
    const activeSession = root.FerreAuth && root.FerreAuth.getSession();
    if (activeSession) form.elements.namedItem('user').value = activeSession.name;

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const request = {
        id: Date.now() + '-' + Math.random().toString(36).slice(2),
        objectId: form.elements.namedItem('objectId').value.trim(),
        reason: form.elements.namedItem('reason').value.trim(),
        user: form.elements.namedItem('user').value.trim(),
        phone: form.elements.namedItem('phone').value.trim(),
        createdAt: new Date().toISOString()
      };

      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      try {
        if (data.configured) await data.forms.requestReturn(request);
        else store.add(request);
        form.reset();
        alertBox.textContent = 'Estaremos procesando tu devolución';
        alertBox.className = 'auth-alert auth-alert-success';
        alertBox.hidden = false;
      } catch (error) {
        alertBox.textContent = 'No se pudo guardar la solicitud: ' + error.message;
        alertBox.className = 'auth-alert auth-alert-error';
        alertBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
