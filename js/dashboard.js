/* ==========================================================================
   STRIDE — dashboard.js
   ========================================================================== */

function showPanel(name) {
  document.querySelectorAll('.dash-panel').forEach(p => p.hidden = p.id !== `panel-${name}`);
  document.querySelectorAll('.dash-nav a[data-panel]').forEach(a => a.toggleAttribute('aria-current', a.dataset.panel === name));
}

function renderWishlist() {
  const ids = Wishlist.items();
  const products = STRIDE_PRODUCTS.filter(p => ids.includes(p.id));
  const grid = document.getElementById('wishlist-grid');
  const empty = document.getElementById('wishlist-empty');
  if (!products.length) { grid.innerHTML = ''; empty.hidden = false; return; }
  empty.hidden = true;
  grid.innerHTML = products.map(productCardHTML).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const initial = params.get('tab') || (window.location.hash ? window.location.hash.slice(1) : 'profile');
  showPanel(['profile', 'orders', 'wishlist', 'addresses', 'payment'].includes(initial) ? initial : 'profile');
  renderWishlist();

  document.querySelectorAll('.dash-nav a[data-panel]').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      showPanel(a.dataset.panel);
      history.replaceState(null, '', `#${a.dataset.panel}`);
    });
  });

  document.getElementById('save-profile-btn')?.addEventListener('click', () => toast('Profile updated successfully'));
});
