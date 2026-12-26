/**
 * Kanso Studio — Product Detail Page Controller (product.js)
 * Reads ?id=<product-id> from the query string, populates product details,
 * finish selector, quantity stepper, accordions, and related products.
 */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('pdp-root');
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id');
  const product =
    KANSO_PRODUCTS.find((p) => p.id === requestedId) || KANSO_PRODUCTS[0];

  document.title = `${product.name} — Kanso Studio`;

  let selectedFinish = product.finishes[0]?.name || 'Standard';
  let quantity = 1;

  // Breadcrumbs
  const breadcrumbCat = document.getElementById('breadcrumb-category');
  const breadcrumbName = document.getElementById('breadcrumb-name');
  if (breadcrumbCat) {
    breadcrumbCat.textContent = product.categoryLabel;
    breadcrumbCat.href = `index.html?category=${encodeURIComponent(product.category)}#catalog`;
  }
  if (breadcrumbName) {
    breadcrumbName.textContent = product.name;
  }

  // Primary media & text
  const imgEl = document.getElementById('pdp-img');
  if (imgEl) {
    imgEl.src = product.image;
    imgEl.alt = product.name;
  }

  document.getElementById('pdp-category').textContent = product.categoryLabel;
  document.getElementById('pdp-title').textContent = product.name;
  document.getElementById('pdp-price').textContent = formatPrice(product.price);
  document.getElementById('pdp-rating-text').textContent = `${product.rating.toFixed(
    1
  )} (${product.reviews} reviews)`;
  document.getElementById('pdp-desc').textContent = product.description;

  // Finish selector
  const finishNameEl = document.getElementById('pdp-finish-name');
  const finishOptionsEl = document.getElementById('pdp-finish-options');
  finishNameEl.textContent = selectedFinish;
  finishOptionsEl.innerHTML = product.finishes
    .map(
      (f, idx) => `
        <button type="button" class="finish-btn ${idx === 0 ? 'active' : ''}"
          data-pdp-finish="${escapeHtml(f.name)}" aria-label="${escapeHtml(f.name)}">
          <span style="background-color:${f.hex};"></span>
        </button>
      `
    )
    .join('');

  finishOptionsEl.querySelectorAll('[data-pdp-finish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedFinish = btn.getAttribute('data-pdp-finish');
      finishNameEl.textContent = selectedFinish;
      finishOptionsEl.querySelectorAll('.finish-btn').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
    });
  });

  // Quantity stepper
  const qtyValEl = document.getElementById('pdp-qty-val');
  document.getElementById('pdp-qty-dec')?.addEventListener('click', () => {
    if (quantity > 1) {
      quantity -= 1;
      qtyValEl.textContent = quantity;
    }
  });
  document.getElementById('pdp-qty-inc')?.addEventListener('click', () => {
    if (quantity < 10) {
      quantity += 1;
      qtyValEl.textContent = quantity;
    }
  });

  // Add to bag
  document.getElementById('pdp-add-btn')?.addEventListener('click', () => {
    addToCart(product.id, selectedFinish, quantity);
    openBagDrawer();
  });

  // Wishlist button
  const wishBtn = document.getElementById('pdp-wish-btn');
  if (wishBtn) {
    wishBtn.setAttribute('data-wishlist-btn', product.id);
    updateWishlistUI();
  }

  // Specifications & Materials accordions
  const specsList = document.getElementById('pdp-specs-list');
  if (specsList) {
    specsList.innerHTML = product.specs
      .map(
        (s) => `
          <div class="specs-row">
            <span class="specs-key">${escapeHtml(s.label)}</span>
            <span class="specs-val">${escapeHtml(s.value)}</span>
          </div>
        `
      )
      .join('');
  }

  const materialsEl = document.getElementById('pdp-materials');
  if (materialsEl) {
    materialsEl.textContent = product.materials;
  }

  // Open the first accordion gently by default
  const firstAccItem = root.querySelector('.accordion-item');
  if (firstAccItem) {
    firstAccItem.classList.add('open');
    const trigger = firstAccItem.querySelector('.accordion-trigger');
    const content = firstAccItem.querySelector('.accordion-content');
    trigger?.setAttribute('aria-expanded', 'true');
    if (content) content.style.maxHeight = `${content.scrollHeight}px`;
  }

  // Related products (same category first, fill up to 4)
  const relatedGrid = document.getElementById('related-grid');
  if (relatedGrid) {
    const sameCategory = KANSO_PRODUCTS.filter(
      (p) => p.category === product.category && p.id !== product.id
    );
    const others = KANSO_PRODUCTS.filter(
      (p) => p.category !== product.category && p.id !== product.id
    );
    const related = [...sameCategory, ...others].slice(0, 4);
    relatedGrid.innerHTML = related.map(renderProductCard).join('');
    updateWishlistUI();
  }

  /* ---------- Customer Reviews & Write a Review ---------- */
  const reviewsListEl = document.getElementById('reviews-list');
  const reviewForm = document.getElementById('review-form');
  const starButtons = document.querySelectorAll('.star-pick-btn');
  let selectedRating = 5;

  const SEEDED_REVIEWS = [
    {
      author: 'Ananya Mehta',
      rating: 5,
      date: '12 Dec 2026',
      comment:
        'Beautiful finish and surprisingly solid build quality. Arrived well packed with zero plastic and blends effortlessly into our living room.'
    },
    {
      author: 'Rohan Kulkarni',
      rating: 5,
      date: '28 Nov 2026',
      comment:
        'Minimalist without feeling cold. Every detail—from the materials to the subtle texture—feels thoughtfully considered.'
    }
  ];

  function loadProductReviews() {
    const all = readStorage(STORAGE_KEYS.reviews, {});
    const custom = Array.isArray(all[product.id]) ? all[product.id] : [];
    return [...custom, ...SEEDED_REVIEWS];
  }

  function renderReviews() {
    if (!reviewsListEl) return;
    const list = loadProductReviews();
    const countEl = document.getElementById('reviews-count');
    if (countEl) countEl.textContent = `${list.length} verified reviews`;

    reviewsListEl.innerHTML = list
      .map(
        (r) => `
          <article class="review-card">
            <div class="review-top">
              <span class="review-author">${escapeHtml(r.author)}</span>
              <span class="review-date">${escapeHtml(r.date)}</span>
            </div>
            <div class="review-stars" aria-label="${r.rating} out of 5 stars">
              ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
            </div>
            <p class="review-body">${escapeHtml(r.comment)}</p>
          </article>
        `
      )
      .join('');
  }

  function updateStarPicker() {
    starButtons.forEach((btn) => {
      const val = Number(btn.getAttribute('data-star'));
      btn.classList.toggle('active', val <= selectedRating);
    });
  }

  starButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRating = Number(btn.getAttribute('data-star'));
      updateStarPicker();
    });
  });

  reviewForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const author = document.getElementById('rev-name').value.trim();
    const comment = document.getElementById('rev-comment').value.trim();
    const errorEl = document.getElementById('rev-error');

    if (!author || comment.length < 10) {
      if (errorEl) {
        errorEl.textContent = 'Please enter your name and at least 10 characters for your review.';
      }
      return;
    }

    if (errorEl) errorEl.textContent = '';
    const all = readStorage(STORAGE_KEYS.reviews, {});
    if (!Array.isArray(all[product.id])) all[product.id] = [];

    all[product.id].unshift({
      author,
      rating: selectedRating,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      comment
    });

    writeStorage(STORAGE_KEYS.reviews, all);
    reviewForm.reset();
    selectedRating = 5;
    updateStarPicker();
    renderReviews();
    showToast('Thank you! Your review has been posted.');
  });

  updateStarPicker();
  renderReviews();
});
