const test = require('node:test');
const assert = require('node:assert/strict');
const { createReviewStore, escapeHTML, REVIEWS_KEY } = require('../resenas.js');

function memoryStorage() {
  const data = new Map();
  return {
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value))
  };
}

test('guarda y recupera reseñas en orden de publicación', () => {
  const storage = memoryStorage();
  const store = createReviewStore(storage);
  const firstReview = {
    author: 'Ana',
    authorEmail: 'ana@example.com',
    productId: 1,
    productName: 'Martillo de uña 16 oz',
    message: 'Funciona muy bien.',
    createdAt: '2026-11-18T12:00:00.000Z'
  };
  const secondReview = {
    author: 'Luis',
    authorEmail: 'luis@example.com',
    productId: 2,
    productName: 'Taladro percutor 650 W',
    message: 'Buena potencia.',
    createdAt: '2026-11-18T13:00:00.000Z'
  };

  store.add(firstReview);
  store.add(secondReview);

  assert.deepEqual(store.list(), [secondReview, firstReview]);
  assert.equal(JSON.parse(storage.getItem(REVIEWS_KEY)).length, 2);
});

test('impide que una misma cuenta valore dos veces el mismo producto', () => {
  const store = createReviewStore(memoryStorage());
  const review = {
    author: 'Ana',
    authorEmail: 'ana@example.com',
    productId: 1,
    productName: 'Martillo de uña 16 oz',
    message: 'Funciona muy bien.',
    rating: 5,
    createdAt: '2026-11-18T12:00:00.000Z'
  };

  store.add(review);

  assert.throws(() => store.add({ ...review, rating: 1 }), /Ya publicaste/);
  assert.equal(store.add({ ...review, productId: 2 }).length, 2);
});

test('el administrador puede guardar una respuesta y retirar una reseña', () => {
  const store = createReviewStore(memoryStorage());
  const review = {
    id: 'review-1',
    author: 'Ana',
    productId: 1,
    productName: 'Martillo',
    message: 'Funciona muy bien.',
    createdAt: '2026-11-18T12:00:00.000Z'
  };
  store.add(review);

  store.reply('review-1', {
    author: 'Administrador',
    authorEmail: 'admin@example.com',
    message: 'Gracias por compartir tu experiencia.',
    createdAt: '2026-11-18T13:00:00.000Z'
  });
  assert.equal(store.list()[0].reply.message, 'Gracias por compartir tu experiencia.');

  assert.equal(store.remove('review-1'), true);
  assert.deepEqual(store.list(), []);
  assert.equal(store.remove('review-1'), false);
});

test('rechaza respuestas vacías y reseñas inexistentes', () => {
  const store = createReviewStore(memoryStorage());
  assert.throws(() => store.remove(''), /identificador válido/);
  assert.throws(() => store.reply('missing', {
    author: 'Admin',
    message: ' ',
    createdAt: '2026-11-18T13:00:00.000Z'
  }), /Escribe una respuesta/);
  assert.throws(() => store.reply('missing', {
    author: 'Admin',
    message: 'Respuesta válida.',
    createdAt: '2026-11-18T13:00:00.000Z'
  }), /No se encontró/);
});

test('informa si el contenido guardado no es una lista de reseñas válida', () => {
  const storage = memoryStorage();
  storage.setItem(REVIEWS_KEY, JSON.stringify({ message: 'invalid' }));

  assert.throws(() => createReviewStore(storage).list(), /formato válido/);
});

test('escapa contenido de reseñas antes de insertarlo en la página', () => {
  assert.equal(escapeHTML('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});
