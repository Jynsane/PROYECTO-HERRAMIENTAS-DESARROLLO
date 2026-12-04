(function (root) {
  'use strict';

  const configured = Boolean(SUPABASE_URL.trim() || SUPABASE_PUBLISHABLE_KEY.trim());
  const url = SUPABASE_URL.trim();
  const key = SUPABASE_PUBLISHABLE_KEY.trim();
  let client;
  let setupError = 'Completa SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY en config.js.';
  if (/^https?:\/\//i.test(url) && key.startsWith('sb_publishable_')) {
    try {
      client = root.supabase.createClient(url, key);
    } catch {
      setupError = 'No se pudo iniciar Supabase. Revisa config.js y la carga del SDK.';
    }
  }

  function requireClient() {
    if (!client) throw new Error(setupError);
    return client;
  }

  async function result(query) {
    const { data, error } = await query;
    if (error) throw new Error(error.message, { cause: error });
    return data;
  }

  const table = name => requireClient().from('ferre_' + name);
  const rpc = (name, args) => result(requireClient().rpc('ferre_' + name, args));

  async function list(buildQuery) {
    const rows = [];
    const pageSize = 100;
    for (let start = 0; ; start += pageSize) {
      const page = await result(buildQuery().range(start, start + pageSize - 1));
      rows.push(...page);
      if (page.length < pageSize) return rows;
    }
  }

  function readLocal(key) {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const items = JSON.parse(raw);
    if (!Array.isArray(items)) throw new Error('El formato local de ' + key + ' no es válido.');
    return items;
  }

  const products = {
    list: kind => list(() => table('products').select('id,category,name,price,desc,tags,img,badge')
      .eq('kind', kind).eq('active', true).order('id')),
    save: (product, id) => id
      ? result(table('products').update(product).eq('id', id).eq('active', true).select('id').single())
      : result(table('products').insert(product)),
    remove: id => result(table('products').update({ active: false }).eq('id', id).eq('active', true).select('id').single()),
    reset: () => rpc('reset_catalog')
  };

  const categories = {
    list: () => list(() => table('categories').select('id,label').eq('active', true).order('position').order('id')),
    async add(category) {
      const existing = await result(table('categories').select('id,active').eq('id', category.id).maybeSingle());
      if (existing && !existing.active) {
        return result(table('categories').update({ label: category.label, active: true }).eq('id', category.id));
      }
      return result(table('categories').insert(category));
    }
  };

  const reviewColumns = 'id,product_id,product_name,author,message,rating,image,created_at,reply:ferre_review_replies(author,message,created_at)';
  const reviewOrder = query => query.order('created_at', { ascending: false }).order('id');
  const reviews = {
    async list() {
      const rows = await list(() => reviewOrder(table('reviews').select(reviewColumns)));
      return rows.map(row => ({
        id: row.id, productId: row.product_id, productName: row.product_name, author: row.author,
        message: row.message, rating: row.rating, image: row.image, createdAt: row.created_at,
        reply: row.reply && { ...row.reply, createdAt: row.reply.created_at }
      }));
    },
    async ratings() {
      const rows = await list(() => reviewOrder(table('reviews').select('id,product_id,rating,created_at')));
      return rows.map(row => ({ id: row.id, productId: row.product_id, rating: row.rating, createdAt: row.created_at }));
    },
    add: review => rpc('write_review', {
      p_id: null, p_product: review.productId, p_message: review.message, p_rating: review.rating, p_image: review.image
    }),
    edit: (id, message, rating, image = null) => rpc('write_review', {
      p_id: id, p_product: null, p_message: message, p_rating: rating, p_image: image
    }),
    remove: async id => Boolean(await result(table('reviews').delete().eq('id', id).select('id').maybeSingle())),
    reply: (id, reply) => rpc('reply_review', { p_review: id, p_message: reply?.message ?? null })
  };

  const forms = {
    contact: fields => result(table('contacts').insert(fields)),
    requestReturn: request => result(table('returns').insert({
      object_id: request.objectId, reason: request.reason, requester: request.user, phone: request.phone
    })),
    list: name => list(() => table(name).select('*').order('created_at', { ascending: false }).order('id')),
    status: (name, id, status) => result(table(name).update({ status }).eq('id', id).select('id').single()),
    remove: (name, id) => result(table(name).delete().eq('id', id).select('id').single())
  };
  const profiles = {
    get: id => result(table('profiles').select('id,name,email,role').eq('id', id).maybeSingle()),
    list: () => list(() => table('profiles').select('id,name,email,role,created_at').order('created_at').order('id')),
    manage: (email, action) => rpc('manage_user', { p_email: email, p_action: action })
  };

  const paymentLabels = new Map([
    ['tarjeta', 'Tarjeta simulada'], ['yape', 'Yape simulado'],
    ['plin', 'Plin simulado'], ['coordinado', 'Pago por coordinar']
  ]);

  function listOrders({ userId, status }, showPayment) {
    return list(() => {
      const columns = 'id,reference,customer_name,phone,delivery,address,city,address_reference,subtotal,shipping,total,status,created_at,updated_at,items:ferre_order_items(line,product_name,unit_price,quantity)';
      const paymentColumns = showPayment ? ',payment_method,payment_status,payment_reference' : '';
      let query = table('orders').select(columns + paymentColumns);
      if (userId) query = query.eq('user_id', userId);
      if (status) query = query.eq('status', status);
      return query.order('created_at', { ascending: false }).order('id', { ascending: false });
    });
  }

  const orders = {
    async list(filters = {}) {
      try {
        return await listOrders(filters, true);
      } catch (error) {
        if (!['42703', 'PGRST204'].includes(error.cause?.code) || !error.message.includes('payment_')) throw error;
        return listOrders(filters, false);
      }
    },
    paymentLabel: method => paymentLabels.get(method) || paymentLabels.get('coordinado'),
    async quote(delivery) {
      await cartQueue;
      const quote = await rpc('quote_order', { p_delivery: delivery });
      return { ...quote, delivery, requestId: newId() };
    },
    place: (quote, fields, payment = 'coordinado') => queueCart(async () => {
      const payload = {
        p_request: quote.requestId, p_cart_version: quote.cart_version, p_fingerprint: quote.fingerprint,
        p_delivery: quote.delivery, p_name: fields.name, p_phone: fields.phone,
        p_address: fields.address, p_city: fields.city, p_address_reference: fields.reference
      };
      try {
        const order = await rpc('checkout_order', { ...payload, p_payment_method: payment }).catch(error => {
          if (error.cause?.code !== 'PGRST202') throw error;
          if (payment === 'coordinado') return rpc('place_order', payload);
          throw new Error('Este proyecto requiere aplicar pagos_pedidos.sql para registrar el pago simulado.');
        });
        if (String(cartState.version) === String(quote.cart_version)) {
          cartState = { items: [], version: Number(quote.cart_version) + 1 };
          cartChanged();
        }
        return order;
      } catch (error) {
        if (error.cause?.code === '40001') {
          try {
            await loadCart();
            cartChanged();
          } catch (refreshError) {
            console.error(refreshError);
          }
        }
        throw error;
      }
    }),
    updateStatus: (id, current, next) => rpc('set_order_status', { p_id: id, p_expected: current, p_next: next })
  };

  const CART_KEY = 'ferremax_cart';
  const CART_IMPORT_KEY = 'ferremax_cart_import';
  let account = null;
  let cartState = { items: [], version: 0 };
  let orderAttempt = null;

  function cartChanged() {
    root.dispatchEvent(new Event('ferremax:cart-updated'));
  }

  async function loadCart() {
    if (!account) return cartState;
    cartState = await result(table('carts').select('items,version').eq('user_id', account).maybeSingle())
      || { items: [], version: 0 };
    return cartState;
  }

  async function initCart() {
    await root.FerreAuth.ready;
    account = configured ? root.FerreAuth.getSession()?.id : null;
    if (!account) return;
    await loadCart();
    const guest = readLocal(CART_KEY);
    if (!guest.length) return;
    const raw = JSON.stringify(guest);
    const pending = JSON.parse(localStorage.getItem(CART_IMPORT_KEY) || 'null');
    const ticket = pending?.raw === raw ? pending : { id: newId(), raw };
    localStorage.setItem(CART_IMPORT_KEY, JSON.stringify(ticket));
    cartState = await rpc('save_cart', { p_version: null, p_items: guest, p_import: ticket.id });
    if (JSON.stringify(readLocal(CART_KEY)) === raw) {
      localStorage.removeItem(CART_KEY);
      localStorage.removeItem(CART_IMPORT_KEY);
    }
    cartChanged();
  }

  function getCart() {
    if (account) return cartState.items.map(item => ({ ...item }));
    try {
      return readLocal(CART_KEY);
    } catch (error) {
      console.error(error);
      return [];
    }
  }

  let cartQueue = Promise.resolve();
  function queueCart(operation) {
    const task = cartQueue.then(operation);
    cartQueue = task.catch(() => {});
    return task;
  }

  function changeCart(change) {
    return queueCart(async () => {
      const next = change(getCart());
      if (!next) return;
      if (account) {
        try {
          cartState = await rpc('save_cart', { p_version: cartState.version, p_items: next, p_import: null });
        } catch (error) {
          try {
            await loadCart();
            cartChanged();
          } catch (refreshError) {
            console.error(refreshError);
          }
          throw error;
        }
      } else {
        if (localStorage.getItem(CART_KEY)) readLocal(CART_KEY);
        localStorage.setItem(CART_KEY, JSON.stringify(next));
      }
      cartChanged();
    });
  }

  async function recordSimulation({ method, delivery, coupon, items }) {
    const payload = { p_method: method, p_delivery: delivery, p_coupon: coupon,
      p_items: items, p_cart_version: account ? cartState.version : null };
    if (JSON.stringify(items) !== JSON.stringify(getCart())) {
      throw new Error('El carrito cambió. Revisa el resumen y vuelve a intentar.');
    }
    const signature = JSON.stringify(payload);
    if (orderAttempt?.signature !== signature) orderAttempt = { id: newId(), signature };
    let reference = null;
    try {
      if (configured) reference = await rpc('save_demo_order', { ...payload, p_id: orderAttempt.id });
    } catch (error) {
      if (error.cause?.code === '40001') {
        await loadCart();
        cartChanged();
      }
      throw error;
    }
    if (account) {
      cartState = { items: [], version: Number(cartState.version) + 1 };
    } else if (JSON.stringify(items) === JSON.stringify(getCart())) {
      localStorage.removeItem(CART_KEY);
      localStorage.removeItem(CART_IMPORT_KEY);
    }
    orderAttempt = null;
    cartChanged();
    return reference;
  }

  root.addEventListener('storage', event => {
    if (event.key === CART_KEY && !account) cartChanged();
  });
  root.addEventListener('focus', () => {
    if (!account) return;
    cartQueue = cartQueue.then(loadCart).then(cartChanged).catch(console.error);
  });

  function newId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
    return hex.replace(/^(........)(....)(....)(....)(............)$/, '$1-$2-$3-$4-$5');
  }

  const migration = {
    snapshot() {
      let source = localStorage.getItem('ferremax_migration_source');
      if (!source) {
        source = newId();
        localStorage.setItem('ferremax_migration_source', source);
      }
      return {
        source,
        catalog: {
          products: readLocal('ferremax_catalog_v1'),
          categories: readLocal('ferremax_categories_v1')
        },
        reviews: readLocal('ferremax_reviews_v1'),
        returns: readLocal('ferremax_return_requests_v1'),
        users: readLocal('ferremax_users').map(({ name, email, createdAt }) => ({ name, email, createdAt })),
        cart: readLocal(CART_KEY)
      };
    },
    async upload(snapshot) {
      const { source, catalog, reviews, returns, users } = snapshot;
      const importRow = (dataset, payload) => rpc('import_legacy', { p_source: source, p_dataset: dataset, p_payload: payload });
      const lines = [];
      if (catalog.products.length || catalog.categories.length) {
        lines.push('Catálogo — ' + await importRow('catalogo', catalog));
      }
      for (const [dataset, records] of [['reseñas', reviews], ['devoluciones', returns], ['cuentas', users]]) {
        for (const record of records) {
          const key = record.id || record.email || '';
          try {
            lines.push(dataset + ' ' + key + ' — ' + await importRow(dataset, record));
          } catch (error) {
            lines.push(dataset + ' ' + key + ' — pendiente. ' + error.message);
          }
        }
      }
      return lines;
    }
  };

  root.FerreData = { configured, requireClient, profiles, products, categories, reviews, forms, orders,
    cart: { init: initCart, get: getCart, change: changeCart, simulate: details => queueCart(() => recordSimulation(details)) },
    migration };
})(window);
