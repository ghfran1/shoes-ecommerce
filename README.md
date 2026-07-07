# Stride — Premium Sneaker E-commerce Website

A production-ready, fully responsive front-end for a luxury sneaker brand. Built with
plain HTML/CSS/JS (no build step required) so it can be opened directly, hosted on any
static host (Netlify, Vercel, GitHub Pages, S3), or used as a template inside a
framework later.

## File structure

```
stride/
├── index.html          Landing page (hero, categories, featured, best sellers, offer, reviews, newsletter)
├── shop.html            Shop page with advanced filtering, sorting, search, skeletons, empty state
├── product.html         Product detail page (gallery/zoom, variants, tabs, related products)
├── cart.html            Shopping cart (editable qty, remove, coupon, shipping, summary)
├── checkout.html        5-step checkout (shipping → delivery → payment → review → confirmation)
├── dashboard.html        User account (profile, orders, wishlist, addresses, payment methods)
├── contact.html          Contact form, map embed, phone/email/hours, WhatsApp button
├── 404.html               Not found error page
├── 500.html               Server error page
├── css/
│   └── style.css        Design system: tokens, base styles, every reusable component
├── js/
│   ├── data.js           Shared product/category/review data (swap for a real API later)
│   ├── main.js            Site-wide: header, dark mode, cart/wishlist state, toasts, back-to-top
│   ├── home.js             Landing-page-only rendering (categories, featured, carousel, countdown)
│   ├── shop.js             Filtering, sorting, search, skeleton loading
│   ├── product.js         PDP gallery, variant selectors, tabs, related products
│   ├── cart.js              Cart rendering, quantity edits, coupon logic
│   ├── checkout.js         Multi-step form state, validation, order placement
│   └── dashboard.js        Account tab switching, wishlist rendering
└── README.md
```

## Design system

All design tokens (color, spacing, radius, shadows, type, motion) live at the top of
`css/style.css` as CSS custom properties. Change a token once and it updates every
component — buttons, cards, forms, nav, footer.

- **Color:** white background, near-black text, `#0F62FE` accent for CTAs and highlights.
- **Type:** Space Grotesk for display/headings, Inter for body and UI.
- **Dark mode:** toggled via `data-theme="dark"` on `<html>`, persisted in `localStorage`.
- **Motion:** all transitions respect `prefers-reduced-motion`.

## State & persistence

Cart and wishlist are stored in `localStorage` (`Cart` and `Wishlist` objects in
`main.js`) so they persist across page loads without a backend. Swap these for real
API calls when wiring up a server.

## Extending it

- Replace `js/data.js` with calls to your real product API.
- Swap the `picsum.photos` / `i.pravatar.cc` placeholder images for real product photography.
- Wire `checkout.js`'s `place-order-btn` handler to your payment provider (Stripe, etc.).
- The Google Maps embed in `contact.html` uses a generic query string — replace with
  your real address or an API-key-based embed for production.

## Accessibility

- Skip-to-content link on every page.
- Visible focus states on all interactive elements.
- Semantic landmarks (`header`, `main`, `footer`, `nav`) and ARIA labels on icon-only buttons.
- Color contrast meets WCAG AA against the white/black/blue palette.
- Reduced-motion support via `prefers-reduced-motion`.
