// Modular Product Catalog Data (Zero external image bloat for instant load)
const PRODUCTS = [
  { id: 1, name: 'Mechanical Keyboard', category: 'Peripherals', price: 3499, icon: '⌨️', desc: 'Tactile hot-swappable switches with white backlight.' },
  { id: 2, name: 'Wireless Ergonomic Mouse', category: 'Peripherals', price: 1499, icon: '🖱️', desc: 'Precision 16000 DPI sensor with USB-C fast charging.' },
  { id: 3, name: '27" 4K IPS Monitor', category: 'Displays', price: 24999, icon: '🖥️', desc: 'Color-accurate display engineered for coding and design.' },
  { id: 4, name: 'Noise-Cancelling Headphones', category: 'Audio', price: 4999, icon: '🎧', desc: '40-hour battery life with low-latency Bluetooth 5.3.' },
  { id: 5, name: 'USB-C Docking Station', category: 'Accessories', price: 2799, icon: '🔌', desc: 'Dual HDMI output, Gigabit Ethernet, and 100W PD.' },
  { id: 6, name: 'Portable NVMe SSD 1TB', category: 'Storage', price: 6999, icon: '💾', desc: '1050 MB/s read speed in an aluminum pocket chassis.' }
];

// Application State
const STATE_KEY = 'techstore_cart_saurav';
let cart = JSON.parse(localStorage.getItem(STATE_KEY)) || [];
let selectedCategory = 'All';

// DOM References
const appView = document.getElementById('app-view');
const cartBadge = document.getElementById('cart-badge');
const toastEl = document.getElementById('toast');
const navLinks = document.querySelectorAll('.nav-link');

function saveCart() {
  localStorage.setItem(STATE_KEY, JSON.stringify(cart));
  updateBadge();
}

function updateBadge() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalQty;
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2200);
}

// View 1: Product Catalog Module
function renderCatalogView() {
  const categories = ['All', ...new Set(PRODUCTS.map(p => p.category))];
  const filtered = selectedCategory === 'All'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === selectedCategory);

  appView.innerHTML = `
    <div class="view-header">
      <h1>Product Catalog</h1>
      <div class="filter-group">
        ${categories.map(cat => `
          <button class="chip ${selectedCategory === cat ? 'active' : ''}" data-cat="${cat}">
            ${cat}
          </button>
        `).join('')}
      </div>
    </div>
    <section class="product-grid">
      ${filtered.map(product => `
        <article class="product-card">
          <div>
            <div class="product-icon">${product.icon}</div>
            <div style="margin-top:0.85rem;">
              <span class="category-tag">${product.category}</span>
              <h2 class="product-title">${product.name}</h2>
              <p class="product-desc">${product.desc}</p>
            </div>
          </div>
          <div class="card-bottom">
            <span class="price">&#8377;${product.price.toLocaleString('en-IN')}</span>
            <button class="btn-primary add-cart-btn" data-id="${product.id}">Add to Cart</button>
          </div>
        </article>
      `).join('')}
    </section>
  `;
}

// View 2: Shopping Cart Module
function renderCartView() {
  if (cart.length === 0) {
    appView.innerHTML = `
      <div class="cart-box" style="text-align:center; padding:3rem 1.5rem;">
        <h2>Your Cart is Empty</h2>
        <p style="color:var(--muted); margin:0.75rem 0 1.5rem;">Explore our catalog and add items to test state persistence.</p>
        <a href="#catalog" class="btn-primary" style="text-decoration:none; display:inline-block;">Browse Catalog</a>
      </div>
    `;
    return;
  }

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  appView.innerHTML = `
    <div class="view-header">
      <h1>Shopping Cart</h1>
    </div>
    <div class="cart-box">
      ${cart.map(item => `
        <div class="cart-row">
          <div>
            <strong>${item.icon} ${item.name}</strong>
            <div style="color:var(--muted); font-size:0.85rem;">&#8377;${item.price.toLocaleString('en-IN')} each</div>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" data-action="dec" data-id="${item.id}">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
          </div>
        </div>
      `).join('')}
      <div class="cart-summary">
        <div>
          <span style="color:var(--muted);">Grand Total:</span>
          <strong style="font-size:1.35rem; margin-left:0.5rem;">&#8377;${totalAmount.toLocaleString('en-IN')}</strong>
        </div>
        <button id="checkout-btn" class="btn-primary">Place Order</button>
      </div>
    </div>
  `;
}

// View 3: System Architecture Info Module
function renderAboutView() {
  appView.innerHTML = `
    <div class="arch-box">
      <h1>Capstone Project Architecture</h1>
      <ul class="arch-list">
        <li><strong>Modular Frontend Architecture:</strong> Separated view renderers, state management, and event delegation.</li>
        <li><strong>Client-Side Hash Routing:</strong> Instant zero-reload navigation across <code>#catalog</code>, <code>#cart</code>, and <code>#about</code> views.</li>
        <li><strong>Asset &amp; Performance Optimization:</strong> Lightweight vector/emoji iconography and zero third-party framework overhead for sub-second load times.</li>
        <li><strong>Persistent Cart State:</strong> Automatic synchronization with <code>window.localStorage</code>.</li>
      </ul>
    </div>
  `;
}

// Client-Side Router
function handleRoute() {
  const hash = window.location.hash.replace('#', '') || 'catalog';

  navLinks.forEach(link => {
    link.classList.toggle('active', link.dataset.route === hash);
  });

  if (hash === 'cart') {
    renderCartView();
  } else if (hash === 'about') {
    renderAboutView();
  } else {
    renderCatalogView();
  }
}

// Delegated Event Handling
appView.addEventListener('click', (e) => {
  // Category Filter
  if (e.target.classList.contains('chip')) {
    selectedCategory = e.target.dataset.cat;
    renderCatalogView();
  }

  // Add to Cart
  if (e.target.classList.contains('add-cart-btn')) {
    const id = Number(e.target.dataset.id);
    const product = PRODUCTS.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    saveCart();
    showToast(`${product.name} added to cart`);
  }

  // Quantity Controls
  if (e.target.classList.contains('qty-btn')) {
    const id = Number(e.target.dataset.id);
    const action = e.target.dataset.action;
    const item = cart.find(i => i.id === id);

    if (item) {
      if (action === 'inc') item.qty += 1;
      if (action === 'dec') item.qty -= 1;
      cart = cart.filter(i => i.qty > 0);
      saveCart();
      renderCartView();
    }
  }

  // Checkout Simulation
  if (e.target.id === 'checkout-btn') {
    cart = [];
    saveCart();
    renderCartView();
    showToast('Order placed successfully!');
  }
});

window.addEventListener('hashchange', handleRoute);
window.addEventListener('DOMContentLoaded', () => {
  updateBadge();
  handleRoute();
});
