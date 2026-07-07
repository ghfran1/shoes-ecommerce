/* ==========================================================================
   STRIDE — cart.js
   ========================================================================== */

let appliedDiscount = 0;
let appliedCode = null;

function renderCart() {
  const items = Cart.items();
  const wrap = document.getElementById('cart-items');
  const empty = document.getElementById('cart-empty');
  const summaryCard = document.querySelector('.summary-card');

  if (!items.length) {
    wrap.innerHTML = '';
    empty.hidden = false;
    summaryCard.style.display = 'none';
    return;
  }
  empty.hidden = true;
  summaryCard.style.display = '';

  wrap.innerHTML = items.map(i => `
    <div class="cart-item" data-id="${i.id}" data-size="${i.size}">
      <img src="${i.img}" alt="${i.name}">
      <div class="meta">
        <strong>${i.name}</strong>
        <small>${i.brand} · Size ${i.size}</small>
        <div class="actions">
          <div class="qty-stepper">
            <button type="button" data-act="dec" aria-label="Decrease quantity">−</button>
            <span>${i.qty}</span>
            <button type="button" data-act="inc" aria-label="Increase quantity">+</button>
          </div>
          <button class="remove" data-act="remove">Remove</button>
        </div>
      </div>
      <div class="line-price">${formatPrice(i.price * i.qty)}</div>
    </div>
  `).join('');

  updateSummary();
}

function updateSummary() {
  const subtotal = Cart.subtotal();
  const shippingCost = Number(document.getElementById('shipping-select')?.value || 0);
  const discount = appliedDiscount ? subtotal * appliedDiscount : 0;
  const total = Math.max(0, subtotal - discount + shippingCost);

  document.getElementById('sum-subtotal').textContent = formatPrice(subtotal);
  document.getElementById('sum-discount').textContent = '−' + formatPrice(discount);
  document.getElementById('sum-total').textContent = formatPrice(total);
}

function bindCartEvents() {
  document.getElementById('cart-items').addEventListener('click', (e) => {
    const row = e.target.closest('.cart-item');
    if (!row) return;
    const id = row.dataset.id;
    const size = Number(row.dataset.size);
    const items = Cart.items();
    const item = items.find(i => i.id === id && i.size === size);
    if (e.target.dataset.act === 'inc') Cart.setQty(id, size, item.qty + 1);
    if (e.target.dataset.act === 'dec') Cart.setQty(id, size, item.qty - 1);
    if (e.target.dataset.act === 'remove') { Cart.remove(id, size); toast('Item removed from cart'); }
    renderCart();
  });

  document.getElementById('apply-coupon').addEventListener('click', () => {
    const code = document.getElementById('coupon-input').value.trim().toUpperCase();
    if (code === 'STRIDE10') { appliedDiscount = 0.10; appliedCode = code; toast('Coupon applied — 10% off'); }
    else if (code) { appliedDiscount = 0; appliedCode = null; toast('Invalid coupon code', 'error'); }
    updateSummary();
  });

  document.getElementById('shipping-select').addEventListener('change', updateSummary);

  document.getElementById('checkout-btn').addEventListener('click', (e) => {
    if (!Cart.items().length) { e.preventDefault(); toast('Add items to your cart first', 'error'); }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  bindCartEvents();
});
