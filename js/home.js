/* ==========================================================================
   STRIDE — home.js (landing page only)
   ========================================================================== */

function renderCategories() {
  const grid = document.getElementById('category-grid');
  if (!grid) return;
  grid.innerHTML = STRIDE_CATEGORIES.map(c => `
    <a href="shop.html?category=${c.id}" class="cat-card">
      <img src="${c.img}" alt="${c.name} shoes collection" loading="lazy" width="600" height="800">
      <span class="label">${c.name}<small>${c.count} styles</small></span>
    </a>
  `).join('');
}

function renderFeatured() {
  const grid = document.getElementById('featured-grid');
  if (!grid) return;
  const featured = STRIDE_PRODUCTS.slice(0, 8);
  grid.innerHTML = featured.map(productCardHTML).join('');
}

function renderBestSellers() {
  const track = document.getElementById('bestseller-track');
  if (!track) return;
  const best = [...STRIDE_PRODUCTS].sort((a, b) => b.sales - a.sales).slice(0, 8);
  track.innerHTML = best.map(productCardHTML).join('');

  document.getElementById('carousel-prev')?.addEventListener('click', () => track.scrollBy({ left: -300, behavior: 'smooth' }));
  document.getElementById('carousel-next')?.addEventListener('click', () => track.scrollBy({ left: 300, behavior: 'smooth' }));
}

function renderReviews() {
  const grid = document.getElementById('review-grid');
  if (!grid) return;
  grid.innerHTML = STRIDE_REVIEWS.map(r => `
    <div class="review-card">
      <div class="review-stars">${ratingStars(r.rating)}</div>
      <p class="review-quote">\u201c${r.quote}\u201d</p>
      <div class="review-person">
        <img class="review-avatar" src="${r.avatar}" alt="${r.name}">
        <div><b>${r.name}</b><span>${r.role}</span></div>
      </div>
    </div>
  `).join('');
}

function initCountdown() {
  const el = document.getElementById('countdown');
  if (!el) return;
  const end = new Date();
  end.setDate(end.getDate() + 2);
  end.setHours(end.getHours() + 14, end.getMinutes() + 36, end.getSeconds() + 10);

  function tick() {
    const diff = Math.max(0, end - new Date());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const pad = n => String(n).padStart(2, '0');
    document.getElementById('cd-days').textContent = pad(d);
    document.getElementById('cd-hours').textContent = pad(h);
    document.getElementById('cd-mins').textContent = pad(m);
    document.getElementById('cd-secs').textContent = pad(s);
  }
  tick();
  setInterval(tick, 1000);
}

document.addEventListener('DOMContentLoaded', () => {
  renderCategories();
  renderFeatured();
  renderBestSellers();
  renderReviews();
  initCountdown();
});


