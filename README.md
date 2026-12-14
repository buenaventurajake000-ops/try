# The Golden Crumb — funnel website

A four-step cookie sales funnel built with plain HTML, CSS, and JavaScript. No frameworks, no build step, no database. It runs straight from XAMPP (or any static host).

**Funnel:** landing page → email capture → menu / offer → cart → checkout → confirmation

---

## Run it

The folder already sits in `C:\xampp\htdocs\golden-crumb`, so:

1. Start **Apache** in the XAMPP Control Panel.
2. Open **http://localhost/golden-crumb/**

No PHP, database, or internet connection is required — the fonts are self-hosted.

---

## Pages

| File | Step | Job |
|---|---|---|
| `index.html` | 1 · Landing | Pitch, proof, $5-off email capture, menu preview |
| `menu.html` | 2 · Offer | Full catalog, filters, add-to-cart, quick-add Sampler |
| `checkout.html` | 3 · Details | Contact, delivery/pickup, bake day, add-on, order summary |
| `thank-you.html` | 4 · Confirm | Receipt, next steps, referral code, subscription upsell |

Shared assets:

```
golden-crumb/
├─ css/style.css        all layout + components
├─ css/fonts.css        @font-face declarations
├─ js/app.js            catalog, cart, checkout, forms
└─ assets/fonts/        Fraunces + Inter variable fonts (OFL)
```

---

## What actually works

- **Cart** — add, remove, change quantity, persistence via `localStorage`, live badge and sticky mobile bar.
- **Promo codes** — `FIRST5` ($5 off) and `CRUMB10` (10% off). The email form hands out `FIRST5`.
- **Delivery logic** — free local delivery over $40, $5 below that; pickup is free.
- **Bake-day picker** — generates the next six Tuesday / Thursday / Saturday dates.
- **Checkout validation** — required fields, email format, phone, ZIP, address only when delivery is selected.
- **Order confirmation** — writes a real order object, clears the cart, renders it on the thank-you page.
- **Referral code** — generated per browser and copy-to-clipboard.
- **Lead capture** — stores the email and pre-fills checkout.
- **Responsive + accessible** — keyboard focus states, labels, `aria-live` errors, reduced-motion support.

> **Demo only:** no payment is processed and nothing is sent to a server. All "orders" live in the browser's `localStorage`.

---

## Customize

**Products and prices** — edit the `PRODUCTS` array at the top of `js/app.js`. Each item needs `id`, `name`, `desc`, `price`, `unit` (`dozen`, `box`, or `mo`), `art`, `badge`, and `cats`. `cats` powers the menu filters (`classic`, `bestseller`, `vegan`, `gf`, `boxes`, `subscribe`).

**Promo codes** — edit the `PROMOS` object in `js/app.js`.

**Free-delivery threshold** — `FREE_DELIVERY_AT` and `DELIVERY_FEE` in `js/app.js`.

**Brand colors** — the `:root` block at the top of `css/style.css` (cream, cocoa, caramel, butter, sage).

**Copy** — all headings and body copy live directly in the HTML.

**Cookie artwork** — pure CSS. The `.cookie` class paints the dough and chocolate chips; flavor variants are `.cookie--dark`, `.cookie--vegan`, `.cookie--pale`, `.cookie--caramel`. To use photos instead, swap the `.product-art` contents for `<img>` tags.

---

## Going live (optional next steps)

1. **Collect leads for real** — point the form in `index.html` at a Formspree / Mailchimp / ConvertKit endpoint, or post it to a small PHP script in this folder.
2. **Take payments** — replace the demo payment block with Stripe Checkout or Square; validate the order server-side.
3. **Send email** — wire order confirmation to your email provider.
4. **Analytics** — add a privacy-friendly script (Plausible, Fathom) and track `add_to_cart`, `begin_checkout`, `purchase`.
5. **Deploy** — upload the folder to any static host (Netlify, Cloudflare Pages, GitHub Pages) or keep it on Apache.

---

## Notes

- Fonts: Fraunces and Inter, licensed under the SIL Open Font License 1.1.
- The brand name, address, reviews, and partner logos are placeholders — replace them before publishing.
