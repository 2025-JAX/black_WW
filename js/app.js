import { CATEGORIES, PRODUCTS } from './data.js';
import { CartManager } from './cart.js';
import { initCustomCursor } from './cursor.js';
import { initSpatialExperience } from './spatial.js';

let activeCategory = 'all';
let activeProduct = null;
let selectedSize = 'L';
let selectedQty = 1;

const cart = new CartManager(renderCart);

document.addEventListener('DOMContentLoaded', () => {
  initSpatialExperience();
  initCustomCursor();
  renderCategories();
  renderProducts();
  renderCart();
  bindEvents();
});

function renderCategories() {
  const grid = document.getElementById('categories-grid');
  if (!grid) return;

  grid.innerHTML = CATEGORIES.map(
    (cat) => `
    <a href="#collection" class="category-card" data-category-jump="${cat.id}" data-cursor="view">
      <img src="${cat.image}" alt="BLACK ${cat.name}" loading="lazy" />
      <div class="category-card-overlay">
        <span class="eyebrow">${cat.subtitle}</span>
        <h3 class="category-card-title">${cat.name}</h3>
        <span class="category-card-count">Explore Collection →</span>
      </div>
    </a>
  `
  ).join('');
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  const filtered =
    activeCategory === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  grid.innerHTML = filtered
    .map(
      (product) => `
    <article class="product-card" data-product-id="${product.id}">
      <div class="product-media" data-open-pdp="${product.id}" data-cursor="view">
        <img src="${product.images[0]}" alt="${product.name}" loading="lazy" />
      </div>
      <div class="product-body">
        <span class="product-cat">${product.categoryLabel}</span>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-price">${product.priceDisplay}</p>
        <div class="product-actions">
          <button class="btn-card" data-quick-add="${product.id}">Add to Bag</button>
          <button class="btn-card" data-open-pdp="${product.id}">Details</button>
        </div>
      </div>
    </article>
  `
    )
    .join('');
}

function renderCart() {
  const countEl = document.getElementById('bag-count');
  const itemsEl = document.getElementById('cart-items');
  const subtotalEl = document.getElementById('cart-subtotal');

  if (countEl) countEl.textContent = cart.getTotalCount();
  if (subtotalEl) subtotalEl.textContent = cart.getSubtotal();
  if (!itemsEl) return;

  if (cart.items.length === 0) {
    itemsEl.innerHTML = `
      <p class="eyebrow" style="color: var(--text-muted); margin-top: 2rem;">
        Your bag is empty.
      </p>
    `;
    return;
  }

  itemsEl.innerHTML = cart.items
    .map(
      (item) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div>
        <div class="product-title" style="font-size: 0.85rem;">${item.name}</div>
        <div class="product-cat" style="margin-top: 0.2rem;">Size: ${item.size}</div>
        <div class="product-price" style="font-size: 0.78rem; margin-top: 0.2rem;">${item.priceDisplay}</div>
        <div class="cart-qty">
          <button data-qty-delta="-1" data-id="${item.id}" data-size="${item.size}" aria-label="Decrease quantity">-</button>
          <span>${item.qty}</span>
          <button data-qty-delta="1" data-id="${item.id}" data-size="${item.size}" aria-label="Increase quantity">+</button>
        </div>
        <button data-remove-item data-id="${item.id}" data-size="${item.size}" style="margin-left: 0.75rem; font-size: 0.7rem; color: var(--text-muted); text-decoration: underline;">
          Remove
        </button>
      </div>
    </div>
  `
    )
    .join('');
}

function openPDP(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  activeProduct = product;
  selectedSize = product.sizes[0] || 'L';
  selectedQty = 1;

  const modal = document.getElementById('pdp-modal');
  const mainImg = document.getElementById('pdp-main-img');
  const thumbs = document.getElementById('pdp-thumbs');
  const title = document.getElementById('pdp-title');
  const price = document.getElementById('pdp-price');
  const desc = document.getElementById('pdp-desc');
  const fabric = document.getElementById('pdp-fabric');
  const sizesWrap = document.getElementById('pdp-sizes');
  const qtyEl = document.getElementById('pdp-qty');

  mainImg.src = product.images[0];
  mainImg.alt = product.name;
  title.textContent = product.name;
  price.textContent = product.priceDisplay;
  desc.textContent = product.description;
  fabric.textContent = product.fabric;
  qtyEl.textContent = selectedQty;

  thumbs.innerHTML = product.images
    .map(
      (img, idx) => `
    <img src="${img}" alt="${product.name} view ${idx + 1}" class="pdp-thumb ${idx === 0 ? 'is-active' : ''}" data-pdp-thumb="${img}" />
  `
    )
    .join('');

  sizesWrap.innerHTML = product.sizes
    .map(
      (size) => `
    <button class="size-btn ${size === selectedSize ? 'is-active' : ''}" data-pdp-size="${size}">${size}</button>
  `
    )
    .join('');

  modal.classList.add('is-open');
}

function bindEvents() {
  const cartDrawer = document.getElementById('cart-drawer');
  const pdpModal = document.getElementById('pdp-modal');

  document.getElementById('bag-trigger')?.addEventListener('click', () => {
    cartDrawer.classList.add('is-open');
  });

  document.getElementById('cart-close')?.addEventListener('click', () => {
    cartDrawer.classList.remove('is-open');
  });

  document.getElementById('pdp-close')?.addEventListener('click', () => {
    pdpModal.classList.remove('is-open');
  });

  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      activeCategory = tab.getAttribute('data-filter');
      renderProducts();
    });
  });

  // Delegated clicks
  document.addEventListener('click', (e) => {
    const catJump = e.target.closest('[data-category-jump]');
    if (catJump) {
      const cat = catJump.getAttribute('data-category-jump');
      activeCategory = cat;
      document.querySelectorAll('.filter-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-filter') === cat);
      });
      renderProducts();
    }

    const openPdpBtn = e.target.closest('[data-open-pdp]');
    if (openPdpBtn) {
      openPDP(openPdpBtn.getAttribute('data-open-pdp'));
    }

    const quickAddBtn = e.target.closest('[data-quick-add]');
    if (quickAddBtn) {
      const prod = PRODUCTS.find((p) => p.id === quickAddBtn.getAttribute('data-quick-add'));
      if (prod) {
        cart.addItem(prod, prod.sizes[0] || 'L', 1);
        cartDrawer.classList.add('is-open');
      }
    }

    const thumb = e.target.closest('[data-pdp-thumb]');
    if (thumb) {
      document.getElementById('pdp-main-img').src = thumb.getAttribute('data-pdp-thumb');
      document.querySelectorAll('.pdp-thumb').forEach((t) => t.classList.remove('is-active'));
      thumb.classList.add('is-active');
    }

    const sizeBtn = e.target.closest('[data-pdp-size]');
    if (sizeBtn) {
      selectedSize = sizeBtn.getAttribute('data-pdp-size');
      document.querySelectorAll('.size-btn').forEach((b) => b.classList.remove('is-active'));
      sizeBtn.classList.add('is-active');
    }

    const qtyDelta = e.target.closest('[data-qty-delta]');
    if (qtyDelta) {
      cart.updateQty(
        qtyDelta.getAttribute('data-id'),
        qtyDelta.getAttribute('data-size'),
        Number(qtyDelta.getAttribute('data-qty-delta'))
      );
    }

    const removeBtn = e.target.closest('[data-remove-item]');
    if (removeBtn) {
      cart.removeItem(
        removeBtn.getAttribute('data-id'),
        removeBtn.getAttribute('data-size')
      );
    }
  });

  // PDP Qty & Add
  document.getElementById('pdp-qty-minus')?.addEventListener('click', () => {
    if (selectedQty > 1) {
      selectedQty -= 1;
      document.getElementById('pdp-qty').textContent = selectedQty;
    }
  });

  document.getElementById('pdp-qty-plus')?.addEventListener('click', () => {
    selectedQty += 1;
    document.getElementById('pdp-qty').textContent = selectedQty;
  });

  document.getElementById('pdp-add-btn')?.addEventListener('click', () => {
    if (!activeProduct) return;
    cart.addItem(activeProduct, selectedSize, selectedQty);
    pdpModal.classList.remove('is-open');
    cartDrawer.classList.add('is-open');
  });

  // Newsletter
  document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.querySelector('input');
    if (input && input.value.trim()) {
      input.value = '';
      input.placeholder = 'SUBSCRIBED — OWN THE NIGHT.';
    }
  });
}
