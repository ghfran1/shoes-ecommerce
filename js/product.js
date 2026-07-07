/* ==========================================================================
   STRIDE — product.js
   ========================================================================== */

function getProductFromURL() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  return STRIDE_PRODUCTS.find(p => p.id === id) || STRIDE_PRODUCTS[0];
}

function availabilityLabel(a) {
  return { 'in-stock': 'In stock, ready to ship', 'low-stock': 'Only a few left', 'out-of-stock': 'Out of stock' }[a] || a;
}

function renderPDP(p) {
  document.title = `${p.name} — Stride`;
  document.getElementById('breadcrumb-current').textContent = p.name;
  const images = [p.img, p.img2, p.img3];
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null;

  document.getElementById('pdp-root').innerHTML = `
    <div class="pdp-grid">
      <div class="pdp-gallery">
        <div class="pdp-thumbs" id="pdp-thumbs">
          ${images.map((src, i) => `<button class="${i === 0 ? 'active' : ''}" data-thumb="${i}" aria-label="View image ${i + 1}"><img src="${src}" alt="" width="84" height="84"></button>`).join('')}
        </div>
        <div class="pdp-main" id="pdp-main">
          <img id="pdp-main-img" src="${images[0]}" alt="${p.name} by ${p.brand}, main product photo">
        </div>
      </div>
      <div class="pdp-info">
        <span class="product-brand">${p.brand}</span>
        <h1>${p.name}</h1>
        <div class="product-rating">${ratingStars(p.rating)} <span>${p.rating} · ${p.reviews} reviews</span></div>
        <div class="pdp-price">
          <span class="price-now">${formatPrice(p.price)}</span>
          ${p.oldPrice ? `<span class="price-old">${formatPrice(p.oldPrice)}</span><span class="price-off">Save ${off}%</span>` : ''}
        </div>
        <p class="pdp-desc">Engineered with a breathable knit upper and responsive foam midsole, the ${p.name} keeps you light on your feet from the first mile to the last. A durable rubber outsole grips confidently across wet and dry surfaces.</p>

        <div class="option-block">
          <div class="option-label"><span>Color</span></div>
          <div class="color-row" id="pdp-colors">
            ${p.colors.map((c, i) => `<button class="color-dot ${i === 0 ? 'active' : ''}" data-color="${c}" style="background:${c}" aria-label="Color option" aria-pressed="${i === 0}"></button>`).join('')}
          </div>
        </div>

        <div class="option-block">
          <div class="option-label"><span>Size</span><a href="#" id="size-guide-link">Size guide</a></div>
          <div class="size-grid" id="pdp-sizes" style="grid-template-columns:repeat(6,1fr)">
            ${p.sizes.map((s, i) => `<button class="size-chip ${i === 0 ? 'active' : ''}" data-size="${s}">${s}</button>`).join('')}
          </div>
        </div>

        <div class="option-block">
          <div class="option-label"><span>Quantity</span></div>
          <div class="qty-stepper" id="pdp-qty">
            <button type="button" data-qty="dec" aria-label="Decrease quantity">−</button>
            <span id="qty-val">1</span>
            <button type="button" data-qty="inc" aria-label="Increase quantity">+</button>
          </div>
          <span style="margin-left:12px;font-size:13px;color:var(--color-text-muted)">${availabilityLabel(p.availability)}</span>
        </div>

        <div class="pdp-actions">
          <button class="btn btn-outline btn-lg" id="add-to-cart-btn" ${p.availability === 'out-of-stock' ? 'disabled' : ''}>Add to Cart</button>
          <button class="btn btn-primary btn-lg" id="buy-now-btn" ${p.availability === 'out-of-stock' ? 'disabled' : ''}>Buy Now</button>
        </div>

        <div class="trust-row">
          <span class="item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="7" width="15" height="10" rx="2"/><path d="M16 10h3l3 3v4h-6"/><circle cx="6" cy="19" r="2"/><circle cx="17" cy="19" r="2"/></svg> Free shipping over $100</span>
          <span class="item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12a8 8 0 1 1 8 8M4 12l3-3M4 12l3 3"/></svg> 30-day free returns</span>
          <span class="item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Secure checkout</span>
        </div>
      </div>
    </div>

    <div class="tabs" role="tablist">
      <button class="tab-btn active" data-tab="desc" role="tab" aria-selected="true">Description</button>
      <button class="tab-btn" data-tab="specs" role="tab" aria-selected="false">Specifications</button>
      <button class="tab-btn" data-tab="reviews" role="tab" aria-selected="false">Reviews (${p.reviews})</button>
    </div>
    <div class="tab-panel active" data-panel="desc">
      <p>The ${p.name} pairs a lightweight ${p.category} silhouette with premium materials chosen for durability and comfort across long days. Every pair is quality-checked before shipping, and comes with a 30-day satisfaction guarantee — wear them, run in them, and return them free if they\u2019re not right.</p>
    </div>
    <div class="tab-panel" data-panel="specs">
      <table class="spec-table">
        <tr><td>Category</td><td style="text-transform:capitalize">${p.category}</td></tr>
        <tr><td>Brand</td><td>${p.brand}</td></tr>
        <tr><td>Upper Material</td><td>Engineered knit mesh</td></tr>
        <tr><td>Midsole</td><td>Responsive foam cushioning</td></tr>
        <tr><td>Outsole</td><td>Durable rubber, multi-surface grip</td></tr>
        <tr><td>Available Sizes</td><td>${p.sizes.join(', ')}</td></tr>
        <tr><td>Weight</td><td>Approx. 260g (size 42)</td></tr>
      </table>
    </div>
    <div class="tab-panel" data-panel="reviews">
      <div class="review-grid">
        ${STRIDE_REVIEWS.map(r => `
          <div class="review-card">
            <div class="review-stars">${ratingStars(r.rating)}</div>
            <p class="review-quote">\u201c${r.quote}\u201d</p>
            <div class="review-person"><img class="review-avatar" src="${r.avatar}" alt="${r.name}"><div><b>${r.name}</b><span>${r.role}</span></div></div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  bindPDPEvents(p, images);
}

function bindPDPEvents(p, images) {
  let qty = 1;
  let selectedSize = p.sizes[0];
  let selectedColor = p.colors[0];

  document.querySelectorAll('[data-thumb]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-thumb]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('pdp-main-img').src = images[Number(btn.dataset.thumb)];
    });
  });

  const main = document.getElementById('pdp-main');
  main.addEventListener('click', () => main.classList.toggle('zoomed'));

  document.querySelectorAll('#pdp-sizes .size-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#pdp-sizes .size-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedSize = Number(btn.dataset.size);
    });
  });

  document.querySelectorAll('#pdp-colors .color-dot').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#pdp-colors .color-dot').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      selectedColor = btn.dataset.color;
    });
  });

  document.getElementById('pdp-qty').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.qty === 'inc') qty++;
    if (btn.dataset.qty === 'dec') qty = Math.max(1, qty - 1);
    document.getElementById('qty-val').textContent = qty;
  });

  document.getElementById('add-to-cart-btn').addEventListener('click', () => {
    Cart.add(p, selectedSize, qty);
    toast(`${p.name} (size ${selectedSize}) added to cart`);
  });

  document.getElementById('buy-now-btn').addEventListener('click', () => {
    Cart.add(p, selectedSize, qty);
    window.location.href = 'checkout.html';
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.tab-panel').forEach(p2 => p2.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      document.querySelector(`[data-panel="${btn.dataset.tab}"]`).classList.add('active');
    });
  });

  document.getElementById('size-guide-link').addEventListener('click', (e) => { e.preventDefault(); toast('Size guide: order your usual street shoe size for the best fit.'); });
}

function renderRelated(p) {
  const related = STRIDE_PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
  const fallback = related.length ? related : STRIDE_PRODUCTS.filter(x => x.id !== p.id).slice(0, 4);
  document.getElementById('related-grid').innerHTML = fallback.map(productCardHTML).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  const p = getProductFromURL();
  renderPDP(p);
  renderRelated(p);
});
