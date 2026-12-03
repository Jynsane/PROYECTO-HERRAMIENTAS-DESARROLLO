(function (root) {
  'use strict';

  function summarizeProductRatings(reviews, productId) {
    const latestByAuthor = new Map();
    reviews
      .filter(review => String(review.productId) === String(productId))
      .slice()
      .sort((first, second) => Date.parse(second.createdAt || 0) - Date.parse(first.createdAt || 0))
      .forEach(review => {
        const author = String(review.authorEmail || review.author || review.id || '');
        if (author && !latestByAuthor.has(author)) latestByAuthor.set(author, review);
      });
    const ratings = Array.from(latestByAuthor.values())
      .filter(review => review.rating !== null && review.rating !== '')
      .map(review => Number(review.rating))
      .filter(rating => Number.isFinite(rating) && rating >= 0 && rating <= 5);
    const average = ratings.length
      ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length
      : 0;

    return {
      count: ratings.length,
      average,
      badge: ratings.length >= 5 && average >= 4.5
        ? 'Destacado'
        : ratings.length >= 3 && average >= 4
          ? 'Popular'
          : ''
    };
  }

  function formatRatingStars(average) {
    const halfSteps = Math.round(Number(average) * 2);
    const fullStars = Math.floor(halfSteps / 2);
    const halfStar = halfSteps % 2 === 1 ? '½' : '';
    return '⭐'.repeat(fullStars) + halfStar;
  }

  const ratings = { summarizeProductRatings, formatRatingStars };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ratings;
  } else {
    root.FerreMaxRatings = ratings;
  }
})(typeof window !== 'undefined' ? window : globalThis);
