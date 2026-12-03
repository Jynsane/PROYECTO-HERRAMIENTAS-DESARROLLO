const test = require('node:test');
const assert = require('node:assert/strict');
const { summarizeProductRatings, formatRatingStars } = require('../rating-utils.js');

test('resume ratings de cero a cinco por producto', () => {
  const reviews = [
    { productId: 7, author: 'Ana', rating: 4 },
    { productId: '7', author: 'Luis', rating: 5 },
    { productId: 7, author: 'María', rating: 3 },
    { productId: 8, author: 'Ana', rating: 5 },
    { productId: 7, author: 'Pedro', rating: 0 }
  ];

  assert.deepEqual(summarizeProductRatings(reviews, 7), {
    count: 4,
    average: 3,
    badge: ''
  });
});

test('marca Destacado solo con promedio y cantidad mínimos', () => {
  const reviews = [5, 5, 5, 5, 4].map((rating, index) => ({
    productId: 1,
    authorEmail: `user${index}@example.com`,
    createdAt: `2026-12-0${index + 1}T12:00:00.000Z`,
    rating
  }));

  assert.equal(summarizeProductRatings(reviews, 1).badge, 'Destacado');
  assert.equal(summarizeProductRatings(reviews.slice(0, 4), 1).badge, 'Popular');
});

test('cuenta una sola calificación por usuario y producto', () => {
  const reviews = [
    { productId: 1, authorEmail: 'ana@example.com', createdAt: '2026-12-02', rating: 5 },
    { productId: 1, authorEmail: 'ana@example.com', createdAt: '2026-12-01', rating: 1 },
    { productId: 1, authorEmail: 'luis@example.com', createdAt: '2026-12-01', rating: 4 }
  ];

  assert.deepEqual(summarizeProductRatings(reviews, 1), {
    count: 2,
    average: 4.5,
    badge: ''
  });
});

test('formatea medias estrellas con la notación de estrellas', () => {
  assert.equal(formatRatingStars(4.5), '⭐⭐⭐⭐½');
});
