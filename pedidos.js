(function () {
  'use strict';

  const statuses = {
    pendiente: 'Pendiente',
    en_preparacion: 'En preparación',
    despachado: 'Despachado',
    listo_para_retiro: 'Listo para retiro',
    entregado: 'Entregado',
    cancelado: 'Cancelado'
  };
  const actionLabels = {
    en_preparacion: 'Empezar preparación',
    despachado: 'Marcar despachado',
    listo_para_retiro: 'Marcar listo para retiro',
    entregado: 'Confirmar entrega',
    cancelado: 'Cancelar pedido'
  };
  const money = amount => 'S/. ' + Number(amount).toFixed(2);
  const dateFormat = new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima'
  });

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[character]));
  }

  function availableActions(order) {
    if (order.status === 'pendiente') return ['en_preparacion', 'cancelado'];
    if (order.status === 'en_preparacion') return [order.delivery === 'delivery' ? 'despachado' : 'listo_para_retiro', 'cancelado'];
    if (order.status === 'despachado' || order.status === 'listo_para_retiro') return ['entregado'];
    return [];
  }

  function renderOrder(order, admin) {
    const items = (order.items || []).slice().sort((a, b) => a.line - b.line);
    const address = [order.address, order.city, order.address_reference].filter(Boolean).join(' · ');
    const actions = admin ? availableActions(order) : [];
    const payment = window.FerreData.orders.paymentLabel(order.payment_method);
    return `<article class="admin-review-card order-details">
      <div class="admin-review-heading">
        <strong>${escapeHTML(order.reference)}</strong>
        <span class="category-pill">${escapeHTML(statuses[order.status])}</span>
      </div>
      <p>Registrado el <time datetime="${escapeHTML(order.created_at)}">${escapeHTML(dateFormat.format(new Date(order.created_at)))}</time></p>
      ${order.updated_at !== order.created_at ? `<p>Actualizado el <time datetime="${escapeHTML(order.updated_at)}">${escapeHTML(dateFormat.format(new Date(order.updated_at)))}</time></p>` : ''}
      ${admin ? `<p><strong>Contacto</strong> · ${escapeHTML(order.customer_name)} ·
        <a href="tel:${escapeHTML(order.phone)}">${escapeHTML(order.phone)}</a></p>` : ''}
      <p><strong>${order.delivery === 'delivery' ? 'Envío a domicilio' : 'Retiro en tienda'}</strong>
        ${address ? ' · ' + escapeHTML(address) : ''}</p>
      <ul>${items.map(item => `<li>${item.quantity} × ${escapeHTML(item.product_name)} ·
        ${money(item.unit_price * item.quantity)}</li>`).join('')}</ul>
      <p>Productos ${money(order.subtotal)} · Envío ${money(order.shipping)} · <strong>Total ${money(order.total)}</strong></p>
      <p>${escapeHTML(payment)}${order.payment_status === 'simulado_aprobado'
        ? ' · Aprobado en la simulación · ' + escapeHTML(order.payment_reference) : ''}</p>
      ${actions.length ? `<div class="order-tools">${actions.map(next => `
        <button type="button" class="admin-btn ${next === 'cancelado' ? 'admin-btn-danger' : ''}"
          data-order-id="${escapeHTML(order.id)}" data-current="${escapeHTML(order.status)}" data-next="${next}">
          ${actionLabels[next]}
        </button>`).join('')}</div>` : ''}
    </article>`;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const adminPanel = document.getElementById('adminOrders');
    const panel = adminPanel || document.getElementById('customerOrders');
    if (!panel) return;
    const admin = Boolean(adminPanel);
    const auth = window.FerreAuth;
    const data = window.FerreData;
    await auth.ready;
    const session = auth.getSession();
    if (!session || (admin && !auth.isAdmin())) return;

    const statusMessage = panel.querySelector('[data-orders-message]');
    if (!data.configured) {
      statusMessage.textContent = 'El historial está disponible cuando FerreMax se conecta a Supabase.';
      return;
    }

    panel.hidden = false;
    const list = panel.querySelector('[data-orders-list]');
    const refresh = panel.querySelector('[data-orders-refresh]');
    const filter = panel.querySelector('#orderStatusFilter');
    refresh.hidden = false;
    if (filter) {
      for (const [value, label] of Object.entries(statuses)) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        filter.appendChild(option);
      }
    }

    let loadNumber = 0;
    async function loadOrders() {
      const currentLoad = ++loadNumber;
      statusMessage.textContent = 'Cargando pedidos…';
      refresh.disabled = true;
      try {
        const orders = await data.orders.list(admin ? { status: filter?.value } : { userId: session.id });
        if (currentLoad !== loadNumber) return;
        list.innerHTML = orders.map(order => renderOrder(order, admin)).join('');
        statusMessage.textContent = orders.length ? '' : admin
          ? 'Aquí aparecerán los pedidos que los clientes confirmen en la pasarela.'
          : 'Aún no tienes pedidos confirmados. En la pasarela, elige Hacer un pedido para registrarlo.';
      } catch (error) {
        if (currentLoad === loadNumber) statusMessage.textContent = 'No se pudieron cargar los pedidos. ' + error.message;
      } finally {
        if (currentLoad === loadNumber) refresh.disabled = false;
      }
    }

    refresh.addEventListener('click', loadOrders);
    filter?.addEventListener('change', loadOrders);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !refresh.disabled && !list.querySelector('button:disabled')) {
        loadOrders();
      }
    });

    if (admin) list.addEventListener('click', async event => {
      const button = event.target.closest('[data-order-id]');
      if (!button) return;
      const { orderId, current, next } = button.dataset;
      if (next === 'cancelado' && !confirm('¿Cancelar este pedido?')) return;
      const buttons = button.closest('article').querySelectorAll('button');
      buttons.forEach(action => { action.disabled = true; });
      try {
        await data.orders.updateStatus(orderId, current, next);
        await loadOrders();
      } catch (error) {
        if (error.cause?.code === '40001') await loadOrders();
        statusMessage.textContent = 'No se pudo actualizar el pedido. ' + error.message;
      } finally {
        buttons.forEach(action => { action.disabled = false; });
      }
    });
    loadOrders();
  });
})();
