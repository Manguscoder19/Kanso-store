/**
 * Kanso Studio — Main Application Logic (app.js)
 * Shared state, shopping bag drawer, wishlist, search/filter/sort,
 * quick-view modal, spotlight selector, accordions, scroll reveal,
 * and newsletter validation.
 */

const STORAGE_KEYS = {
  cart: 'kanso_cart_v1',
  wishlist: 'kanso_wishlist_v1',
  theme: 'kanso_theme_v1',
  reviews: 'kanso_reviews_v1'
};

const FREE_SHIPPING_THRESHOLD = 12000;
const SHIPPING_FEE = 499;

/* Apply saved theme immediately to avoid flash */
(function applyInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  } catch {
    // ignore
  }
})();

/* ---------- State Helpers ---------- */
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

let cart = readStorage(STORAGE_KEYS.cart, []);
let wishlist = readStorage(STORAGE_KEYS.wishlist, []);

const catalogState = {
  category: 'all',
  query: '',
  sort: 'featured'
};

let activeModalProductId = null;
let activeModalFinish = null;
let activeSpotlightFinish =
  (KANSO_PRODUCTS.find((p) => p.id === 'monolith-one-speaker')?.finishes[0]?.name) || 'Oatmeal';

/* ---------- Utilities ---------- */
function formatPrice(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

function getProductById(id) {
  return KANSO_PRODUCTS.find((p) => p.id === id);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 2400);
}

/* ---------- Cart Management ---------- */
function saveCart() {
  writeStorage(STORAGE_KEYS.cart, cart);
  updateCartBadges();
  renderBagDrawer();
}

function addToCart(productId, finishName = '', quantity = 1) {
  const product = getProductById(productId);
  if (!product) return;

  const resolvedFinish = finishName || product.finishes[0]?.name || 'Standard';
  const existing = cart.find(
    (item) => item.id === productId && item.finish === resolvedFinish
  );

  if (existing) {
    existing.qty += quantity;
  } else {
    cart.push({
      id: product.id,
      finish: resolvedFinish,
      qty: quantity
    });
  }

  saveCart();
  showToast(`Added ${product.name} to bag`);
}

function updateCartQty(productId, finish, delta) {
  const index = cart.findIndex((item) => item.id === productId && item.finish === finish);
  if (index === -1) return;

  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
}

function removeFromCart(productId, finish) {
  cart = cart.filter((item) => !(item.id === productId && item.finish === finish));
  saveCart();
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function getCartSubtotal() {
  return cart.reduce((sum, item) => {
    const product = getProductById(item.id);
    return product ? sum + product.price * item.qty : sum;
  }, 0);
}

function updateCartBadges() {
  const count = getCartCount();
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = count;
    el.setAttribute('data-empty', count === 0 ? 'true' : 'false');
  });
}

function renderBagDrawer() {
  const listEl = document.getElementById('bag-items');
  const subtotalEl = document.getElementById('bag-subtotal');
  const meterTextEl = document.getElementById('shipping-meter-text');
  const meterFillEl = document.getElementById('shipping-bar-fill');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (!listEl || !subtotalEl) return;

  const subtotal = getCartSubtotal();
  subtotalEl.textContent = formatPrice(subtotal);

  if (meterTextEl && meterFillEl) {
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
    meterFillEl.style.width = `${pct}%`;
    meterTextEl.textContent =
      remaining === 0
        ? 'You have unlocked complimentary shipping.'
        : `Add ${formatPrice(remaining)} more for complimentary shipping.`;
  }

  if (checkoutBtn) {
    checkoutBtn.disabled = cart.length === 0;
    checkoutBtn.style.opacity = cart.length === 0 ? '0.45' : '1';
  }

  if (cart.length === 0) {
    listEl.innerHTML = `
      <div class="bag-empty">
        <p>Your bag is currently empty.</p>
        <button type="button" class="btn-text" data-close-bag>Continue Exploring</button>
      </div>
    `;
    return;
  }

  listEl.innerHTML = cart
    .map((item) => {
      const product = getProductById(item.id);
      if (!product) return '';
      return `
        <div class="bag-item">
          <div class="bag-item-img">
            <img src="${product.image}" alt="${escapeHtml(product.name)}" loading="lazy" />
          </div>
          <div class="bag-item-details">
            <div class="bag-item-top">
              <div>
                <a href="product.html?id=${encodeURIComponent(product.id)}" class="bag-item-name">
                  ${escapeHtml(product.name)}
                </a>
                <div class="bag-item-finish">${escapeHtml(item.finish)}</div>
              </div>
              <div class="bag-item-price">${formatPrice(product.price * item.qty)}</div>
            </div>
            <div class="bag-item-bottom">
              <div class="qty-control" aria-label="Quantity selector">
                <button type="button" class="qty-btn" data-qty-delta="-1"
                  data-id="${product.id}" data-finish="${escapeHtml(item.finish)}"
                  aria-label="Decrease quantity">−</button>
                <span class="qty-val">${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-delta="1"
                  data-id="${product.id}" data-finish="${escapeHtml(item.finish)}"
                  aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="remove-btn"
                data-remove-id="${product.id}" data-finish="${escapeHtml(item.finish)}">
                Remove
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

function openBagDrawer() {
  const overlay = document.getElementById('bag-overlay');
  if (!overlay) return;
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}

function closeBagDrawer() {
  const overlay = document.getElementById('bag-overlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
}

/* ---------- Wishlist ---------- */
function toggleWishlist(productId) {
  const product = getProductById(productId);
  if (!product) return false;

  const idx = wishlist.indexOf(productId);
  let added = false;
  if (idx === -1) {
    wishlist.push(productId);
    added = true;
    showToast(`Saved ${product.name}`);
  } else {
    wishlist.splice(idx, 1);
    showToast(`Removed ${product.name} from saved`);
  }

  writeStorage(STORAGE_KEYS.wishlist, wishlist);
  updateWishlistUI();
  return added;
}

function updateWishlistUI() {
  const count = wishlist.length;
  document.querySelectorAll('[data-wishlist-count]').forEach((el) => {
    el.textContent = count;
    el.setAttribute('data-empty', count === 0 ? 'true' : 'false');
  });

  document.querySelectorAll('[data-wishlist-btn]').forEach((btn) => {
    const id = btn.getAttribute('data-wishlist-btn');
    const isSaved = wishlist.includes(id);
    btn.classList.toggle('active', isSaved);
    btn.setAttribute('aria-pressed', String(isSaved));
  });

  renderWishlistDrawer();
}

/* ---------- Theme Toggle ---------- */
function initThemeToggle() {
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem(STORAGE_KEYS.theme, next);
      } catch {
        // ignore
      }
      showToast(next === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
    });
  });
}

/* ---------- Wishlist Drawer ---------- */
function renderWishlistDrawer() {
  const listEl = document.getElementById('wishlist-items');
  if (!listEl) return;

  const valid = wishlist.map(getProductById).filter(Boolean);
  if (valid.length === 0) {
    listEl.innerHTML = `
      <div class="bag-empty">
        <p>No saved objects yet.</p>
        <button type="button" class="btn-text" data-close-wishlist>Explore Collection</button>
      </div>
    `;
    return;
  }

  listEl.innerHTML = valid
    .map(
      (product) => `
        <div class="bag-item">
          <div class="bag-item-img">
            <img src="${product.image}" alt="${escapeHtml(product.name)}" loading="lazy" />
          </div>
          <div class="bag-item-details">
            <div class="bag-item-top">
              <div>
                <a href="product.html?id=${encodeURIComponent(product.id)}" class="bag-item-name">
                  ${escapeHtml(product.name)}
                </a>
                <div class="bag-item-finish">${escapeHtml(product.categoryLabel)}</div>
              </div>
              <div class="bag-item-price">${formatPrice(product.price)}</div>
            </div>
            <div class="wishlist-item-actions">
              <button type="button" class="move-to-bag-btn" data-move-to-bag="${product.id}">
                Move to Bag
              </button>
              <button type="button" class="remove-btn" data-wishlist-remove="${product.id}">
                Remove
              </button>
            </div>
          </div>
        </div>
      `
    )
    .join('');
}

function openWishlistDrawer() {
  const overlay = document.getElementById('wishlist-overlay');
  if (!overlay) return;
  renderWishlistDrawer();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}

function closeWishlistDrawer() {
  const overlay = document.getElementById('wishlist-overlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
}

/* ---------- Checkout Modal ---------- */
function renderCheckoutSummary() {
  const itemsEl = document.getElementById('checkout-summary-items');
  const subtotalEl = document.getElementById('checkout-subtotal');
  const shippingEl = document.getElementById('checkout-shipping');
  const totalEl = document.getElementById('checkout-total');
  if (!itemsEl) return;

  const subtotal = getCartSubtotal();
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  itemsEl.innerHTML = cart
    .map((item) => {
      const product = getProductById(item.id);
      if (!product) return '';
      return `
        <div class="summary-item">
          <span>${escapeHtml(product.name)} × ${item.qty}</span>
          <span>${formatPrice(product.price * item.qty)}</span>
        </div>
      `;
    })
    .join('');

  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Free' : formatPrice(shipping);
  if (totalEl) totalEl.textContent = formatPrice(total);
}

function openCheckoutModal() {
  const overlay = document.getElementById('checkout-overlay');
  if (!overlay || cart.length === 0) return;

  const formWrap = document.getElementById('checkout-form-view');
  const successWrap = document.getElementById('checkout-success-view');
  if (formWrap) formWrap.style.display = 'block';
  if (successWrap) successWrap.style.display = 'none';

  renderCheckoutSummary();
  closeBagDrawer();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}

function closeCheckoutModal() {
  const overlay = document.getElementById('checkout-overlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
}

function initCheckout() {
  const overlay = document.getElementById('checkout-overlay');
  const form = document.getElementById('checkout-form');
  if (!overlay) return;

  overlay.querySelectorAll('[data-close-checkout]').forEach((el) => {
    el.addEventListener('click', closeCheckoutModal);
  });

  // Payment option active state
  overlay.querySelectorAll('.payment-option').forEach((label) => {
    label.addEventListener('click', () => {
      overlay.querySelectorAll('.payment-option').forEach((l) => l.classList.remove('active'));
      label.classList.add('active');
    });
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('checkout-error');
    const name = document.getElementById('co-name').value.trim();
    const email = document.getElementById('co-email').value.trim();
    const phone = document.getElementById('co-phone').value.trim();
    const address = document.getElementById('co-address').value.trim();
    const city = document.getElementById('co-city').value.trim();
    const pincode = document.getElementById('co-pincode').value.trim();

    if (!name || !address || !city || !pincode) {
      errorEl.textContent = 'Please complete all required shipping fields.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errorEl.textContent = 'Please enter a valid email address.';
      return;
    }
    if (!/^\d{6}$/.test(pincode)) {
      errorEl.textContent = 'Please enter a valid 6-digit Indian PIN code.';
      return;
    }
    if (phone && !/^[+\d\s-]{8,15}$/.test(phone)) {
      errorEl.textContent = 'Please enter a valid phone number.';
      return;
    }

    errorEl.textContent = '';
    const orderId = `KNS-${Math.floor(100000 + Math.random() * 900000)}`;
    const subtotal = getCartSubtotal();
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = formatPrice(subtotal + shipping);

    document.getElementById('checkout-order-id').textContent = orderId;
    document.getElementById('checkout-success-text').textContent =
      `Thank you, ${name}. Your order of ${total} has been confirmed. A receipt has been sent to ${email}.`;

    document.getElementById('checkout-form-view').style.display = 'none';
    document.getElementById('checkout-success-view').style.display = 'block';

    cart = [];
    saveCart();
    form.reset();
    showToast(`Order ${orderId} confirmed!`);
  });
}

/* ---------- Header & Mobile Nav ---------- */
function initHeader() {
  const header = document.getElementById('site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const mobileNav = document.getElementById('mobile-nav');
  const openBtn = document.getElementById('menu-toggle');
  const closeBtns = document.querySelectorAll('[data-close-mobile-nav]');

  const openNav = () => {
    if (!mobileNav) return;
    mobileNav.classList.add('open');
    mobileNav.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };

  const closeNav = () => {
    if (!mobileNav) return;
    mobileNav.classList.remove('open');
    mobileNav.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  };

  openBtn?.addEventListener('click', openNav);
  closeBtns.forEach((btn) => btn.addEventListener('click', closeNav));

  mobileNav?.querySelectorAll('[data-category-select]').forEach((link) => {
    link.addEventListener('click', closeNav);
  });
}

/* ---------- Bag & Global Drawer Events ---------- */
function initBagEvents() {
  document.querySelectorAll('[data-open-bag]').forEach((btn) => {
    btn.addEventListener('click', openBagDrawer);
  });

  document.querySelectorAll('[data-open-wishlist]').forEach((btn) => {
    btn.addEventListener('click', openWishlistDrawer);
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close-bag]')) {
      closeBagDrawer();
      return;
    }

    if (e.target.closest('[data-close-wishlist]')) {
      closeWishlistDrawer();
      return;
    }

    const moveBtn = e.target.closest('[data-move-to-bag]');
    if (moveBtn) {
      const id = moveBtn.getAttribute('data-move-to-bag');
      addToCart(id);
      wishlist = wishlist.filter((w) => w !== id);
      writeStorage(STORAGE_KEYS.wishlist, wishlist);
      updateWishlistUI();
      closeWishlistDrawer();
      openBagDrawer();
      return;
    }

    const wishRemoveBtn = e.target.closest('[data-wishlist-remove]');
    if (wishRemoveBtn) {
      const id = wishRemoveBtn.getAttribute('data-wishlist-remove');
      wishlist = wishlist.filter((w) => w !== id);
      writeStorage(STORAGE_KEYS.wishlist, wishlist);
      updateWishlistUI();
      return;
    }

    const qtyBtn = e.target.closest('[data-qty-delta]');
    if (qtyBtn) {
      const id = qtyBtn.getAttribute('data-id');
      const finish = qtyBtn.getAttribute('data-finish');
      const delta = Number(qtyBtn.getAttribute('data-qty-delta'));
      updateCartQty(id, finish, delta);
      return;
    }

    const removeBtn = e.target.closest('[data-remove-id]');
    if (removeBtn) {
      removeFromCart(
        removeBtn.getAttribute('data-remove-id'),
        removeBtn.getAttribute('data-finish')
      );
      return;
    }

    const wishBtn = e.target.closest('[data-wishlist-btn]');
    if (wishBtn) {
      toggleWishlist(wishBtn.getAttribute('data-wishlist-btn'));
      return;
    }

    const quickAdd = e.target.closest('[data-quick-add]');
    if (quickAdd) {
      addToCart(quickAdd.getAttribute('data-quick-add'));
      openBagDrawer();
      return;
    }

    const quickView = e.target.closest('[data-quick-view]');
    if (quickView) {
      openQuickView(quickView.getAttribute('data-quick-view'));
      return;
    }
  });

  document.getElementById('checkout-btn')?.addEventListener('click', () => {
    if (cart.length === 0) return;
    if (document.getElementById('checkout-overlay')) {
      openCheckoutModal();
      return;
    }
    const total = formatPrice(getCartSubtotal());
    cart = [];
    saveCart();
    closeBagDrawer();
    showToast(`Order confirmed (${total}) — Thank you for shopping with Kanso.`);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBagDrawer();
      closeWishlistDrawer();
      closeCheckoutModal();
      closeQuickView();
      const mobileNav = document.getElementById('mobile-nav');
      if (mobileNav?.classList.contains('open')) {
        mobileNav.classList.remove('open');
        mobileNav.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('no-scroll');
      }
    }
  });
}

/* ---------- Accordions ---------- */
function initAccordions(scope = document) {
  scope.querySelectorAll('.accordion-trigger').forEach((trigger) => {
    if (trigger.dataset.bound === 'true') return;
    trigger.dataset.bound = 'true';

    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const content = item.querySelector('.accordion-content');
      const isOpen = item.classList.contains('open');

      item.classList.toggle('open', !isOpen);
      trigger.setAttribute('aria-expanded', String(!isOpen));
      content.style.maxHeight = !isOpen ? `${content.scrollHeight}px` : '0px';
    });
  });
}

/* ---------- Scroll Reveal ---------- */
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

/* ---------- Newsletter Validation ---------- */
function initNewsletter() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;

  const input = document.getElementById('newsletter-email');
  const message = document.getElementById('newsletter-message');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = input.value.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!isValid) {
      message.textContent = 'Please enter a valid email address.';
      message.className = 'newsletter-message error';
      input.focus();
      return;
    }

    message.textContent = 'Thank you. You are subscribed to Kanso Studio dispatches.';
    message.className = 'newsletter-message success';
    form.reset();
  });
}

/* ---------- Quick View Modal ---------- */
function openQuickView(productId) {
  const product = getProductById(productId);
  const overlay = document.getElementById('quickview-overlay');
  if (!product || !overlay) return;

  activeModalProductId = product.id;
  activeModalFinish = product.finishes[0]?.name || 'Standard';

  document.getElementById('qv-img').src = product.image;
  document.getElementById('qv-img').alt = product.name;
  document.getElementById('qv-category').textContent = product.categoryLabel;
  document.getElementById('qv-title').textContent = product.name;
  document.getElementById('qv-price').textContent = formatPrice(product.price);
  document.getElementById('qv-desc').textContent = product.description;
  document.getElementById('qv-detail-link').href = `product.html?id=${encodeURIComponent(
    product.id
  )}`;

  const finishNameEl = document.getElementById('qv-finish-name');
  const finishOptionsEl = document.getElementById('qv-finish-options');
  finishNameEl.textContent = activeModalFinish;
  finishOptionsEl.innerHTML = product.finishes
    .map(
      (f, idx) => `
        <button type="button" class="finish-btn ${idx === 0 ? 'active' : ''}"
          data-qv-finish="${escapeHtml(f.name)}" aria-label="${escapeHtml(f.name)}">
          <span style="background-color:${f.hex};"></span>
        </button>
      `
    )
    .join('');

  finishOptionsEl.querySelectorAll('[data-qv-finish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeModalFinish = btn.getAttribute('data-qv-finish');
      finishNameEl.textContent = activeModalFinish;
      finishOptionsEl.querySelectorAll('.finish-btn').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
    });
  });

  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}

function closeQuickView() {
  const overlay = document.getElementById('quickview-overlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
}

function initQuickView() {
  const overlay = document.getElementById('quickview-overlay');
  if (!overlay) return;

  overlay.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeQuickView);
  });

  document.getElementById('qv-add-btn')?.addEventListener('click', () => {
    if (!activeModalProductId) return;
    addToCart(activeModalProductId, activeModalFinish, 1);
    closeQuickView();
    openBagDrawer();
  });
}

/* ---------- Product Card Template ---------- */
function renderProductCard(product) {
  const isSaved = wishlist.includes(product.id);
  const badgeHtml = product.badge
    ? `<span class="product-badge">${escapeHtml(product.badge)}</span>`
    : '';
  const swatchesHtml = product.finishes
    .map(
      (f) =>
        `<span class="swatch-dot" style="background-color:${f.hex};" title="${escapeHtml(
          f.name
        )}"></span>`
    )
    .join('');

  return `
    <article class="product-card">
      <div class="product-media">
        <a href="product.html?id=${encodeURIComponent(product.id)}" aria-label="View ${escapeHtml(
          product.name
        )}">
          <img src="${product.image}" alt="${escapeHtml(product.name)}" loading="lazy" />
        </a>
        ${badgeHtml}
        <button type="button" class="wishlist-btn ${isSaved ? 'active' : ''}"
          data-wishlist-btn="${product.id}" aria-pressed="${isSaved}"
          aria-label="Save ${escapeHtml(product.name)}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
        <div class="product-quick-actions">
          <button type="button" class="quick-add-btn" data-quick-add="${product.id}">
            Add to Bag
          </button>
          <button type="button" class="quick-view-btn" data-quick-view="${product.id}">
            Quick View
          </button>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category-label">${escapeHtml(product.categoryLabel)}</span>
        <div class="product-row">
          <a href="product.html?id=${encodeURIComponent(product.id)}" class="product-name">
            ${escapeHtml(product.name)}
          </a>
          <span class="product-price">${formatPrice(product.price)}</span>
        </div>
        <div class="product-swatches" aria-label="Available finishes">
          ${swatchesHtml}
        </div>
      </div>
    </article>
  `;
}

/* ---------- Homepage Catalog Logic ---------- */
function getFilteredProducts() {
  let items = [...KANSO_PRODUCTS];

  if (catalogState.category !== 'all') {
    items = items.filter((p) => p.category === catalogState.category);
  }

  if (catalogState.query.trim()) {
    const q = catalogState.query.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q)
    );
  }

  switch (catalogState.sort) {
    case 'price-asc':
      items.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      items.sort((a, b) => b.price - a.price);
      break;
    case 'name-asc':
      items.sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      break;
  }

  return items;
}

function renderCatalog() {
  const grid = document.getElementById('product-grid');
  const meta = document.getElementById('results-meta');
  if (!grid) return;

  const items = getFilteredProducts();
  const categoryObj = KANSO_CATEGORIES.find((c) => c.id === catalogState.category);
  const categoryLabel = categoryObj ? categoryObj.label : 'All Objects';

  if (meta) {
    meta.textContent = catalogState.query.trim()
      ? `Showing ${items.length} ${items.length === 1 ? 'object' : 'objects'} for “${catalogState.query.trim()}” in ${categoryLabel}`
      : `Showing ${items.length} ${items.length === 1 ? 'object' : 'objects'} · ${categoryLabel}`;
  }

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No objects found</h3>
        <p>Try adjusting your search query or switching to another category.</p>
        <button type="button" class="btn btn-outline" id="reset-filters-btn">
          Reset Filters
        </button>
      </div>
    `;
    document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
      catalogState.category = 'all';
      catalogState.query = '';
      catalogState.sort = 'featured';
      const searchInput = document.getElementById('catalog-search');
      const sortSelect = document.getElementById('catalog-sort');
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'featured';
      document.getElementById('search-clear')?.classList.remove('visible');
      syncCategoryUI();
      renderCatalog();
    });
    return;
  }

  grid.innerHTML = items.map(renderProductCard).join('');
}

function syncCategoryUI() {
  document.querySelectorAll('[data-category-select]').forEach((el) => {
    const cat = el.getAttribute('data-category-select');
    el.classList.toggle('active', cat === catalogState.category);
  });
}

function initCatalog() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  // Read optional ?category= from URL (e.g. linked from product.html)
  const params = new URLSearchParams(window.location.search);
  const initialCat = params.get('category');
  if (initialCat && KANSO_CATEGORIES.some((c) => c.id === initialCat)) {
    catalogState.category = initialCat;
  }

  // Category selection across header nav, category strip, and filter pills
  document.querySelectorAll('[data-category-select]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const cat = el.getAttribute('data-category-select');
      const shouldScroll = el.hasAttribute('data-scroll-catalog');
      if (el.tagName === 'A') e.preventDefault();

      catalogState.category = cat;
      syncCategoryUI();
      renderCatalog();

      if (shouldScroll) {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Search input
  const searchInput = document.getElementById('catalog-search');
  const clearBtn = document.getElementById('search-clear');
  const headerSearchBtn = document.getElementById('header-search-btn');

  searchInput?.addEventListener('input', (e) => {
    catalogState.query = e.target.value;
    clearBtn?.classList.toggle('visible', catalogState.query.length > 0);
    renderCatalog();
  });

  clearBtn?.addEventListener('click', () => {
    catalogState.query = '';
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    clearBtn.classList.remove('visible');
    renderCatalog();
  });

  headerSearchBtn?.addEventListener('click', () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => searchInput?.focus(), 420);
  });

  // Sort dropdown
  document.getElementById('catalog-sort')?.addEventListener('change', (e) => {
    catalogState.sort = e.target.value;
    renderCatalog();
  });

  // Featured Spotlight finish selector & Add to Bag
  const spotBtns = document.querySelectorAll('[data-spotlight-finish]');
  const spotFinishName = document.getElementById('spotlight-finish-name');
  spotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSpotlightFinish = btn.getAttribute('data-spotlight-finish');
      if (spotFinishName) spotFinishName.textContent = activeSpotlightFinish;
      spotBtns.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  document.getElementById('spotlight-add-btn')?.addEventListener('click', () => {
    addToCart('monolith-one-speaker', activeSpotlightFinish, 1);
    openBagDrawer();
  });

  syncCategoryUI();
  renderCatalog();
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initHeader();
  initBagEvents();
  initCheckout();
  initQuickView();
  initAccordions();
  initNewsletter();
  initCatalog();
  initScrollReveal();
  updateCartBadges();
  updateWishlistUI();
  renderBagDrawer();
});
