/* ==========================================================================
   STRIDE — checkout.js
   ========================================================================== */

let currentStep = 1;
let deliveryCost = 0;

function goToStep(step) {
  document.querySelectorAll('.checkout-step').forEach(p => p.hidden = Number(p.dataset.panel) !== step);
  document.querySelectorAll('.step-node').forEach(n => {
    const s = Number(n.dataset.step);
    n.classList.toggle('active', s === step);
    n.classList.toggle('done', s < step);
  });
  currentStep = step;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateForm(formEl) {
  let valid = true;
  formEl.querySelectorAll('input[required]').forEach(input => {
    const field = input.closest('.field');
    const ok = input.type === 'email' ? input.checkValidity() : input.value.trim().length > 0;
    field.classList.toggle('invalid', !ok);
    if (!ok) valid = false;
  });
  return valid;
}

function renderSummary() {
  const items = Cart.items();
  const subtotal = Cart.subtotal();
  const total = subtotal + deliveryCost;

  document.getElementById('checkout-line-items').innerHTML = items.map(i => `
    <div class="summary-row"><span>${i.name} × ${i.qty} <small style="color:var(--color-text-faint)">(Size ${i.size})</small></span><span>${formatPrice(i.price * i.qty)}</span></div>
  `).join('') || '<p style="color:var(--color-text-muted);font-size:14px">Your cart is empty.</p>';

  document.getElementById('co-subtotal').textContent = formatPrice(subtotal);
  document.getElementById('co-shipping').textContent = deliveryCost ? formatPrice(deliveryCost) : 'Free';
  document.getElementById('co-total').textContent = formatPrice(total);
}

function renderReview() {
  const items = Cart.items();
  document.getElementById('review-items').innerHTML = `
    <div class="dash-card" style="margin-bottom:var(--sp-4)">
      <strong>Shipping to</strong>
      <p style="color:var(--color-text-muted);margin-top:6px">
        ${document.getElementById('fname').value} ${document.getElementById('lname').value}<br>
        ${document.getElementById('address').value}, ${document.getElementById('city').value} ${document.getElementById('zip').value}<br>
        ${document.getElementById('country').value}
      </p>
    </div>
    ${items.map(i => `
      <div class="cart-item"><img src="${i.img}" alt="${i.name}"><div class="meta"><strong>${i.name}</strong><small>${i.brand} · Size ${i.size} · Qty ${i.qty}</small></div><div class="line-price">${formatPrice(i.price * i.qty)}</div></div>
    `).join('')}
  `;
}

function bindCheckoutEvents() {
  document.querySelectorAll('[data-next]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.next);
      if (currentStep === 1 && !validateForm(document.getElementById('shipping-form'))) { toast('Please fill in all required fields', 'error'); return; }
      if (currentStep === 3) {
        const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
        if (paymentMethod === 'card' && !validateForm(document.getElementById('card-form'))) { toast('Please complete payment details', 'error'); return; }
      }
      if (next === 4) renderReview();
      goToStep(next);
    });
  });

  document.querySelectorAll('[data-back]').forEach(btn => btn.addEventListener('click', () => goToStep(Number(btn.dataset.back))));

  document.querySelectorAll('input[name="delivery"]').forEach(radio => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('input[name="delivery"]').forEach(r => r.closest('.radio-card').classList.toggle('active', r.checked));
      deliveryCost = Number(radio.value);
      renderSummary();
    });
  });

  document.querySelectorAll('input[name="payment"]').forEach(radio => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('input[name="payment"]').forEach(r => r.closest('.radio-card').classList.toggle('active', r.checked));
      document.getElementById('card-form').style.display = radio.value === 'card' && radio.checked ? '' : 'none';
    });
  });

  document.getElementById('place-order-btn').addEventListener('click', () => {
    const orderNum = 'STR-' + Math.floor(100000 + Math.random() * 899999);
    document.getElementById('order-number').textContent = '#' + orderNum;
    Cart.clear();
    goToStep(5);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (!Cart.items().length) {
    document.getElementById('checkout-line-items').innerHTML = '<p style="color:var(--color-text-muted);font-size:14px">Your cart is empty — add items before checking out.</p>';
  }
  renderSummary();
  bindCheckoutEvents();
});
