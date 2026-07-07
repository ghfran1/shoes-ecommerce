/* ==========================================================================
   STRIDE — shop.js
   ========================================================================== */

const ShopState = {
  category: [],
  brand: [],
  size: [],
  color: [],
  rating: 0,
  availability: [],
  priceMax: 220,
  search: '',
  sort: 'newest',
};

function uniqueBrands() { return [...new Set(STRIDE_PRODUCTS.map(p => p.brand))]; }
function uniqueSizes() { return [...new Set(STRIDE_PRODUCTS.flatMap(p => p.sizes))].sort((a, b) => a - b); }
function uniqueColors() { return [...new Set(STRIDE_PRODUCTS.flatMap(p => p.colors))]; }

function buildFilterUI() {
  document.getElementById('filter-category').innerHTML = STRIDE_CATEGORIES.map(c => `
    <label class="check-row"><input type="checkbox" value="${c.id}" data-filter="category"> ${c.name} <span class="n">${c.count}</span></label>
  `).join('');

  document.getElementById('filter-brand').innerHTML = uniqueBrands().map(b => `
    <label class="check-row"><input type="checkbox" value="${b}" data-filter="brand"> ${b}</label>
  `).join('');

  document.getElementById('filter-size').innerHTML = uniqueSizes().map(s => `
    <button class="size-chip" data-filter="size" data-value="${s}" type="button" aria-pressed="false">${s}</button>
  `).join('');

  document.getElementById('filter-color').innerHTML = uniqueColors().map(c => `
    <button class="color-dot" data-filter="color" data-value="${c}" type="button" style="background:${c}" aria-label="Color ${c}" aria-pressed="false"></button>
  `).join('');

  document.getElementById('filter-rating').innerHTML = [4, 3].map(r => `
    <label class="check-row"><input type="radio" name="rating" value="${r}" data-filter="rating"> ${r}★ &amp; up</label>
  `).join('') + `<label class="check-row"><input type="radio" name="rating" value="0" data-filter="rating" checked> Any rating</label>`;

  document.getElementById('filter-availability').innerHTML = [
    ['in-stock', 'In Stock'], ['low-stock', 'Low Stock'], ['out-of-stock', 'Out of Stock'],
  ].map(([v, l]) => `<label class="check-row"><input type="checkbox" value="${v}" data-filter="availability"> ${l}</label>`).join('');
}

function readFilterUI() {
  ShopState.category = [...document.querySelectorAll('[data-filter="category"]:checked')].map(i => i.value);
  ShopState.brand = [...document.querySelectorAll('[data-filter="brand"]:checked')].map(i => i.value);
  ShopState.availability = [...document.querySelectorAll('[data-filter="availability"]:checked')].map(i => i.value);
  const ratingChecked = document.querySelector('[data-filter="rating"]:checked');
  ShopState.rating = ratingChecked ? Number(ratingChecked.value) : 0;
  ShopState.priceMax = Number(document.getElementById('price-max').value);
}

function applyFilters() {
  readFilterUI();
  let results = STRIDE_PRODUCTS.filter(p => {
    if (ShopState.category.length && !ShopState.category.includes(p.category)) return false;
    if (ShopState.brand.length && !ShopState.brand.includes(p.brand)) return false;
    if (ShopState.size.length && !p.sizes.some(s => ShopState.size.includes(s))) return false;
    if (ShopState.color.length && !p.colors.some(c => ShopState.color.includes(c))) return false;
    if (ShopState.availability.length && !ShopState.availability.includes(p.availability)) return false;
    if (p.price > ShopState.priceMax) return false;
    if (ShopState.rating && p.rating < ShopState.rating) return false;
    if (ShopState.search && !`${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(ShopState.search.toLowerCase())) return false;
    return true;
  });

  switch (ShopState.sort) {
    case 'price-asc': results.sort((a, b) => a.price - b.price); break;
    case 'price-desc': results.sort((a, b) => b.price - a.price); break;
    case 'bestselling': results.sort((a, b) => b.sales - a.sales); break;
    default: results.sort((a, b) => new Date(b.created) - new Date(a.created));
  }
  renderResults(results);
  renderActiveTags();
}

function renderSkeletons(n = 8) {
  const grid = document.getElementById('shop-grid');
  grid.innerHTML = Array.from({ length: n }).map(() => `
    <div class="product-card skeleton-card">
      <div class="product-media skeleton"></div>
      <div class="product-body">
        <div class="skeleton-line w-40"></div>
        <div class="skeleton-line w-80"></div>
        <div class="skeleton-line w-60"></div>
      </div>
    </div>
  `).join('');
}

function renderResults(results) {
  const grid = document.getElementById('shop-grid');
  const empty = document.getElementById('empty-state');
  document.getElementById('result-count').textContent = `Showing ${results.length} of ${STRIDE_PRODUCTS.length} products`;
  if (!results.length) {
    grid.innerHTML = '';
    empty.hidden = false;
    return;
  }
  empty.hidden = true;
  grid.innerHTML = results.map(productCardHTML).join('');
}

function renderActiveTags() {
  const wrap = document.getElementById('active-tags');
  const tags = [];
  ShopState.category.forEach(c => tags.push({ label: STRIDE_CATEGORIES.find(x => x.id === c)?.name || c, clear: () => uncheck('category', c) }));
  ShopState.brand.forEach(b => tags.push({ label: b, clear: () => uncheck('brand', b) }));
  ShopState.availability.forEach(a => tags.push({ label: a, clear: () => uncheck('availability', a) }));
  if (ShopState.rating) tags.push({ label: `${ShopState.rating}★ & up`, clear: () => { document.querySelector('[data-filter="rating"][value="0"]').checked = true; applyFilters(); } });
  if (ShopState.priceMax < 220) tags.push({ label: `Under $${ShopState.priceMax}`, clear: () => { document.getElementById('price-max').value = 220; document.getElementById('price-max-label').textContent = '$220'; applyFilters(); } });

  wrap.innerHTML = tags.map((t, i) => `<span class="filter-tag">${t.label}<button data-tagclear="${i}" aria-label="Remove filter">✕</button></span>`).join('');
  wrap.querySelectorAll('[data-tagclear]').forEach(btn => btn.addEventListener('click', () => tags[Number(btn.dataset.tagclear)].clear()));
}

function uncheck(filterName, value) {
  document.querySelector(`[data-filter="${filterName}"][value="${value}"]`).checked = false;
  applyFilters();
}

function bindFilterEvents() {
  document.querySelectorAll('.filter-title').forEach(title => {
    title.addEventListener('click', () => title.closest('.filter-group').classList.toggle('collapsed'));
  });

  document.querySelectorAll('[data-filter="category"], [data-filter="brand"], [data-filter="availability"], [data-filter="rating"]')
    .forEach(input => input.addEventListener('change', applyFilters));

  document.querySelectorAll('[data-filter="size"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = Number(btn.dataset.value);
      const active = btn.classList.toggle('active');
      btn.setAttribute('aria-pressed', active);
      ShopState.size = active ? [...ShopState.size, v] : ShopState.size.filter(s => s !== v);
      applyFilters();
    });
  });

  document.querySelectorAll('[data-filter="color"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.value;
      const active = btn.classList.toggle('active');
      btn.setAttribute('aria-pressed', active);
      ShopState.color = active ? [...ShopState.color, v] : ShopState.color.filter(c => c !== v);
      applyFilters();
    });
  });

  const priceMax = document.getElementById('price-max');
  priceMax.addEventListener('input', () => {
    document.getElementById('price-max-label').textContent = '$' + priceMax.value;
    applyFilters();
  });

  document.getElementById('sort-select').addEventListener('change', (e) => { ShopState.sort = e.target.value; applyFilters(); });

  document.getElementById('clear-filters').addEventListener('click', resetFilters);
  document.getElementById('empty-clear').addEventListener('click', resetFilters);

  document.getElementById('open-filters')?.addEventListener('click', () => document.getElementById('filters').classList.add('open'));
  document.getElementById('apply-filters-mobile')?.addEventListener('click', () => document.getElementById('filters').classList.remove('open'));

  document.getElementById('nav-search-input')?.addEventListener('input', (e) => { ShopState.search = e.target.value; applyFilters(); });
}

function resetFilters() {
  document.querySelectorAll('#filters input[type="checkbox"]').forEach(i => i.checked = false);
  document.querySelector('[data-filter="rating"][value="0"]').checked = true;
  document.querySelectorAll('.size-chip.active, .color-dot.active').forEach(el => { el.classList.remove('active'); el.setAttribute('aria-pressed', 'false'); });
  document.getElementById('price-max').value = 220;
  document.getElementById('price-max-label').textContent = '$220';
  ShopState.size = []; ShopState.color = []; ShopState.search = '';
  const searchInput = document.getElementById('nav-search-input');
  if (searchInput) searchInput.value = '';
  applyFilters();
}

function applyURLParams() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category');
  const q = params.get('q');
  const sort = params.get('sort');
  if (category) {
    const box = document.querySelector(`[data-filter="category"][value="${category}"]`);
    if (box) box.checked = true;
  }
  if (q) { ShopState.search = q; const input = document.getElementById('nav-search-input'); if (input) input.value = q; }
  if (sort === 'newest') ShopState.sort = 'newest';
  if (sort === 'discount') ShopState.sort = 'price-asc';
}

document.addEventListener('DOMContentLoaded', () => {
  buildFilterUI();
  bindFilterEvents();
  applyURLParams();
  renderSkeletons();
  setTimeout(applyFilters, 500); // simulate network fetch with skeleton loading
});
