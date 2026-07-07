/* ==========================================================================
   STRIDE — main.js
   Site-wide behaviour shared by every page: header state, mobile nav,
   dark mode, cart/wishlist persistence, toasts, back-to-top, WhatsApp FAB.
   ========================================================================== */

const Store = {
  get(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
};

const Cart = {
  KEY: 'stride_cart',
  items() { return Store.get(this.KEY, []); },
  save(items) { Store.set(this.KEY, items); Cart.updateBadge(); },
  add(product, size, qty = 1) {
    const items = this.items();
    const existing = items.find(i => i.id === product.id && i.size === size);
    if (existing) existing.qty += qty;
    else items.push({ id: product.id, name: product.name, brand: product.brand, price: product.price, img: product.img, size, qty });
    this.save(items);
  },
  remove(id, size) { this.save(this.items().filter(i => !(i.id === id && i.size === size))); },
  setQty(id, size, qty) {
    const items = this.items();
    const it = items.find(i => i.id === id && i.size === size);
    if (it) it.qty = Math.max(1, qty);
    this.save(items);
  },
  count() { return this.items().reduce((s, i) => s + i.qty, 0); },
  subtotal() { return this.items().reduce((s, i) => s + i.price * i.qty, 0); },
  clear() { this.save([]); },
  updateBadge() {
    document.querySelectorAll('[data-cart-count]').forEach(el => {
      const n = Cart.count();
      el.textContent = n;
      el.style.display = n > 0 ? 'flex' : 'none';
    });
  },
};

const Wishlist = {
  KEY: 'stride_wishlist',
  items() { return Store.get(this.KEY, []); },
  has(id) { return this.items().includes(id); },
  toggle(id) {
    let items = this.items();
    if (items.includes(id)) items = items.filter(i => i !== id);
    else items.push(id);
    Store.set(this.KEY, items);
    this.updateBadge();
    return items.includes(id);
  },
  updateBadge() {
    document.querySelectorAll('[data-wishlist-count]').forEach(el => {
      const n = Wishlist.items().length;
      el.textContent = n;
      el.style.display = n > 0 ? 'flex' : 'none';
    });
  },
};

function toast(message, type = 'success') {
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.setAttribute('role', 'status');
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(30px)'; setTimeout(() => el.remove(), 250); }, 2600);
}

function initTheme() {
  const saved = Store.get('stride_theme', null);
  const theme = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('.dark-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      Store.set('stride_theme', next);
    });
  });
}

function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const toggle = document.querySelector('.nav-toggle');
  const panel = document.querySelector('.mobile-panel');
  if (toggle && panel) {
    toggle.addEventListener('click', () => {
      const open = panel.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      panel.classList.remove('open');
      document.body.style.overflow = '';
    }));
  }
}

function initBackToTop() {
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 500), { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function initWhatsApp() {
  if (document.querySelector('.whatsapp-fab')) return;
  const a = document.createElement('a');
  a.href = 'https://wa.me/15551234567';
  a.className = 'whatsapp-fab';
  a.target = '_blank';
  a.rel = 'noopener';
  a.setAttribute('aria-label', 'Chat with us on WhatsApp');
  a.innerHTML = '<svg viewBox="0 0 24 24"><path d="M17.5 14.4c-.3-.1-1.6-.8-1.9-.9-.2-.1-.4-.1-.6.1-.2.2-.6.9-.8 1.1-.1.2-.3.2-.5.1-1.4-.6-2.5-1.4-3.4-2.9-.1-.2-.1-.4.1-.6.2-.2.4-.5.6-.7.2-.2.2-.4.1-.6-.1-.2-.6-1.5-.8-2-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.1s.9 2.4 1 2.6c1.4 1.9 3 3.3 5.2 4.1.7.3 1.3.4 1.7.3.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.1.1-1.2-.1-.1-.3-.2-.5-.3z"/><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.1 8.1 0 0 1-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>';
  document.body.appendChild(a);
}

/* ---------- Product card renderer (shared by home / shop / PDP related) ---------- */
function productCardHTML(p) {
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null;
  const fav = Wishlist.has(p.id) ? 'active' : '';
  return `
  <article class="product-card" data-id="${p.id}">
    <div class="product-media">
      ${p.badge === 'sale' ? `<span class="badge">-${off}%</span>` : ''}
      ${p.badge === 'new' ? `<span class="badge new">New</span>` : ''}
      <button class="fav-btn ${fav}" aria-label="Add to wishlist" aria-pressed="${!!fav}" data-fav="${p.id}">
        <svg viewBox="0 0 24 24" stroke-width="2"><path d="M12.1 21s-7.6-4.6-10-9.1C.5 8.4 2.2 5 5.6 4.4c2-.3 3.7.6 4.9 2.3 1.2-1.7 2.9-2.6 4.9-2.3 3.4.6 5.1 4 3.5 7.5-2.4 4.5-10 9.1-10 9.1z"/></svg>
      </button>
      <a href="product.html?id=${p.id}" aria-label="View ${p.name}"><img src="${p.img}" alt="${p.name} — ${p.brand}" loading="lazy" width="700" height="700"></a>
      <div class="quick-add">
        <button class="btn btn-dark btn-block btn-sm" data-quickadd="${p.id}">Add to Cart</button>
      </div>
    </div>
    <div class="product-body">
      <span class="product-brand">${p.brand}</span>
      <a href="product.html?id=${p.id}"><h3 class="product-name">${p.name}</h3></a>
      <div class="product-rating">${ratingStars(p.rating)} <span>${p.rating} (${p.reviews})</span></div>
      <div class="product-price">
        <span class="price-now">${formatPrice(p.price)}</span>
        ${p.oldPrice ? `<span class="price-old">${formatPrice(p.oldPrice)}</span><span class="price-off">-${off}%</span>` : ''}
      </div>
      <div class="swatches">${p.colors.map(c => `<span class="swatch" style="background:${c}"></span>`).join('')}</div>
    </div>
  </article>`;
}

function initGlobalProductEvents() {
  document.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
      const id = favBtn.getAttribute('data-fav');
      const active = Wishlist.toggle(id);
      favBtn.classList.toggle('active', active);
      favBtn.setAttribute('aria-pressed', active);
      toast(active ? 'Added to wishlist' : 'Removed from wishlist');
    }
    const quickAdd = e.target.closest('[data-quickadd]');
    if (quickAdd) {
      const id = quickAdd.getAttribute('data-quickadd');
      const p = STRIDE_PRODUCTS.find(x => x.id === id);
      if (p) { Cart.add(p, p.sizes[0], 1); toast(`${p.name} added to cart`); }
    }
  });
}

function initNewsletterForms() {
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (input && input.checkValidity()) {
        toast('You\u2019re subscribed — welcome to Stride.');
        input.value = '';
      } else {
        toast('Enter a valid email address', 'error');
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initHeader();
  initBackToTop();
  initWhatsApp();
  initGlobalProductEvents();
  initNewsletterForms();
  Cart.updateBadge();
  Wishlist.updateBadge();

  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
