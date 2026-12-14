/* =========================================================
   The Golden Crumb — shared funnel logic
   Cart in localStorage, no dependencies.
   ========================================================= */
(function () {
  "use strict";

  /* -------------------------------------------------------
     Catalog
     ------------------------------------------------------- */
  const PRODUCTS = [
    {
      id: "choc-chip",
      name: "Classic Chocolate Chip",
      desc: "Brown butter, two chocolates, flaky salt. The one that started it all.",
      price: 32,
      unit: "dozen",
      art: "",
      badge: "Bestseller",
      cats: ["classic", "bestseller"]
    },
    {
      id: "double-choc",
      name: "Double Chocolate Rye",
      desc: "Dark cocoa, rye flour, bittersweet chunks. Deep, malty, not too sweet.",
      price: 35,
      unit: "dozen",
      art: "cookie--dark",
      cats: ["classic"]
    },
    {
      id: "pecan",
      name: "Brown Butter Pecan",
      desc: "Toasted pecans, a whisper of maple, sea salt on top.",
      price: 35,
      unit: "dozen",
      art: "cookie--caramel",
      cats: ["classic"]
    },
    {
      id: "caramel",
      name: "Salted Caramel Stuffed",
      desc: "A caramel core, vanilla dough, pretzel crumb. Bring napkins.",
      price: 38,
      unit: "dozen",
      art: "",
      badge: "Sells out",
      cats: ["classic", "bestseller"]
    },
    {
      id: "vegan-oat",
      name: "Oat Cranberry",
      desc: "Chewy oats, dried cranberry, orange zest. Entirely plant-based.",
      price: 32,
      unit: "dozen",
      art: "cookie--vegan",
      cats: ["classic", "vegan"]
    },
    {
      id: "almond-gf",
      name: "Almond Flour Chocolate",
      desc: "Almond flour, dark chocolate, no wheat. Crisp edge, fudgy middle.",
      price: 38,
      unit: "dozen",
      art: "cookie--pale",
      cats: ["classic", "gf"]
    },
    {
      id: "seasonal",
      name: "Peppermint Mocha",
      desc: "December only. Cocoa dough, crushed peppermint, espresso glaze.",
      price: 36,
      unit: "dozen",
      art: "cookie--dark",
      badge: "Seasonal",
      cats: ["classic"]
    },
    {
      id: "sampler",
      name: "The Sampler Box",
      desc: "Six cookies, six flavors. The indecisive person's best friend.",
      price: 21,
      unit: "box",
      art: "cookie--vegan",
      cats: ["boxes"]
    },
    {
      id: "gift-dozen",
      name: "Dozen Gift Box",
      desc: "Twelve cookies, ribbon, and a handwritten note card. Ships gift-ready.",
      price: 40,
      unit: "box",
      art: "cookie--caramel",
      badge: "Gift",
      cats: ["boxes", "bestseller"]
    },
    {
      id: "party-box",
      name: "Party Box",
      desc: "Twenty-four mixed cookies for an office, a shower, or a very good Tuesday.",
      price: 74,
      unit: "box",
      art: "cookie--dark",
      cats: ["boxes"]
    },
    {
      id: "subscription",
      name: "Cookie of the Month",
      desc: "One dozen of the seasonal bake, delivered on the first bake day. Skip anytime.",
      price: 34,
      unit: "mo",
      art: "",
      badge: "Subscribe",
      cats: ["subscribe"]
    }
  ];

  const CART_KEY = "gc_cart_v1";
  const PROMO_KEY = "gc_promo_v1";
  const LEAD_KEY = "gc_lead_v1";
  const ORDER_KEY = "gc_last_order_v1";
  const ADDON_KEY = "gc_addon_v1";
  const DELIVERY_FEE = 5;
  const FREE_DELIVERY_AT = 40;

  const PROMOS = {
    FIRST5: { type: "fixed", value: 5, label: "$5 off your first order" },
    CRUMB10: { type: "percent", value: 10, label: "10% off" }
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const money = (n) =>
    "$" +
    Number(n).toLocaleString("en-US", {
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
      maximumFractionDigits: 2
    });

  const money2 = (n) =>
    "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const productById = (id) => PRODUCTS.find((p) => p.id === id);

  /* -------------------------------------------------------
     Storage
     ------------------------------------------------------- */
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function getCart() {
    const cart = readJSON(CART_KEY, []);
    if (!Array.isArray(cart)) return [];
    return cart.filter((line) => line && productById(line.id) && line.qty > 0);
  }

  function saveCart(cart) {
    writeJSON(CART_KEY, cart);
    document.dispatchEvent(new CustomEvent("cart:change"));
  }

  function cartCount() {
    return getCart().reduce((sum, line) => sum + line.qty, 0);
  }

  function cartSubtotal() {
    return getCart().reduce((sum, line) => {
      const p = productById(line.id);
      return sum + p.price * line.qty;
    }, 0);
  }

  function addToCart(id, qty) {
    qty = qty || 1;
    if (!productById(id)) return;
    const cart = getCart();
    const line = cart.find((l) => l.id === id);
    if (line) line.qty = Math.min(24, line.qty + qty);
    else cart.push({ id: id, qty: Math.min(24, qty) });
    saveCart(cart);
    renderAll();
  }

  function setQty(id, qty) {
    let cart = getCart();
    const line = cart.find((l) => l.id === id);
    if (!line) return;
    line.qty = Math.max(0, Math.min(24, qty));
    if (line.qty === 0) cart = cart.filter((l) => l.id !== id);
    saveCart(cart);
    renderAll();
  }

  function getPromo() {
    const code = (localStorage.getItem(PROMO_KEY) || "").toUpperCase();
    return PROMOS[code] ? { code: code, def: PROMOS[code] } : null;
  }

  function setPromo(code) {
    if (code) localStorage.setItem(PROMO_KEY, code.toUpperCase());
    else localStorage.removeItem(PROMO_KEY);
    document.dispatchEvent(new CustomEvent("cart:change"));
  }

  function discountFor(subtotal) {
    const promo = getPromo();
    if (!promo) return 0;
    if (promo.def.type === "fixed") return Math.min(subtotal, promo.def.value);
    return Math.round(subtotal * (promo.def.value / 100) * 100) / 100;
  }

  /* -------------------------------------------------------
     Cart drawer
     ------------------------------------------------------- */
  let drawer = null;

  function ensureDrawer() {
    if (drawer) return drawer;

    const layer = document.createElement("div");
    layer.className = "cart-layer";
    layer.innerHTML = [
      '<div class="cart-overlay" data-close-cart></div>',
      '<aside class="cart" role="dialog" aria-modal="true" aria-labelledby="cartTitle" aria-hidden="true">',
      '  <header class="cart-head">',
      '    <h2 id="cartTitle">Your bag</h2>',
      '    <button class="icon-btn" type="button" data-close-cart aria-label="Close bag">&#10005;</button>',
      "  </header>",
      '  <div class="cart-body" data-cart-body></div>',
      '  <footer class="cart-foot" data-cart-foot></footer>',
      "</aside>"
    ].join("");

    document.body.appendChild(layer);
    drawer = layer;

    layer.addEventListener("click", (event) => {
      const target = event.target.closest("[data-close-cart]");
      if (target) closeCart();
    });

    $("[data-cart-body]", layer).addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-action]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const line = getCart().find((l) => l.id === id);
      if (!line) return;
      if (btn.dataset.action === "inc") setQty(id, line.qty + 1);
      if (btn.dataset.action === "dec") setQty(id, line.qty - 1);
      if (btn.dataset.action === "remove") setQty(id, 0);
    });

    const foot = $("[data-cart-foot]", layer);
    foot.addEventListener("click", (event) => {
      if (event.target.closest("[data-apply-promo]")) applyPromo();
      if (event.target.closest("[data-remove-promo]")) {
        setPromo("");
        renderCart();
        toast("Promo removed");
      }
    });

    foot.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && event.target.matches("[data-promo-input]")) {
        event.preventDefault();
        applyPromo();
      }
    });

    return layer;
  }

  function applyPromo() {
    const input = $("[data-promo-input]");
    if (!input) return;
    const code = input.value.trim().toUpperCase();
    if (!code) return;
    if (!PROMOS[code]) {
      const msg = $("[data-promo-msg]");
      if (msg) {
        msg.textContent = "That code isn't valid. Try FIRST5.";
        msg.classList.add("is-bad");
      }
      return;
    }
    setPromo(code);
    renderCart();
    toast("Promo applied — " + PROMOS[code].label);
  }

  function cartItemHTML(line) {
    const p = productById(line.id);
    const per = p.unit === "mo" ? "/mo" : "";
    return [
      '<div class="cart-item">',
      '  <div class="cart-item-art"><div class="cookie ' + p.art + '"></div></div>',
      "  <div>",
      "    <h3>" + p.name + "</h3>",
      '    <p class="item-meta">' + money2(p.price) + " " + per + " · per " + p.unit + "</p>",
      '    <p class="item-price">' + money2(p.price * line.qty) + "</p>",
      "  </div>",
      '  <div class="qty">',
      '    <button type="button" data-action="dec" data-id="' + p.id + '" aria-label="Remove one ' + p.name + '">&minus;</button>',
      "    <span>" + line.qty + "</span>",
      '    <button type="button" data-action="inc" data-id="' + p.id + '" aria-label="Add one ' + p.name + '">+</button>',
      "  </div>",
      "</div>"
    ].join("");
  }

  function renderCart() {
    ensureDrawer();
    if (!drawer) return;

    const cart = getCart();
    const body = $("[data-cart-body]", drawer);
    const foot = $("[data-cart-foot]", drawer);

    if (!cart.length) {
      body.innerHTML = [
        '<div class="cart-empty">',
        '  <div class="cookie"></div>',
        "  <h3>Your bag is empty</h3>",
        "  <p>Six recipes are waiting. Start with a dozen classics.</p>",
        '  <a class="btn btn--primary" href="menu.html">Browse the menu</a>',
        "</div>"
      ].join("");
      foot.innerHTML = '<p class="micro">Free local delivery on orders over $40.</p>';
      return;
    }

    body.innerHTML = cart.map(cartItemHTML).join("");

    const subtotal = cartSubtotal();
    const discount = discountFor(subtotal);
    const promo = getPromo();
    const afterDiscount = Math.max(0, subtotal - discount);
    const remaining = Math.max(0, FREE_DELIVERY_AT - afterDiscount);

    const promoBlock = promo
      ? [
          '<div class="promo-row">',
          '  <input value="' + promo.code + '" readonly aria-label="Applied promo code">',
          '  <button type="button" data-remove-promo>Remove</button>',
          "</div>",
          '<p class="promo-msg">' + promo.def.label + " applied</p>"
        ].join("")
      : [
          '<div class="promo-row">',
          '  <input type="text" placeholder="Promo code" data-promo-input aria-label="Promo code">',
          '  <button type="button" data-apply-promo>Apply</button>',
          "</div>",
          '<p class="promo-msg" data-promo-msg aria-live="polite"></p>'
        ].join("");

    const shipNote =
      remaining > 0
        ? '<p class="free-ship">Add ' + money2(remaining) + " for free local delivery</p>"
        : '<p class="free-ship is-met">Free local delivery unlocked</p>';

    foot.innerHTML = [
      promoBlock,
      shipNote,
      '<div class="totals">',
      '  <div class="total-row"><span>Subtotal</span><span>' + money2(subtotal) + "</span></div>",
      discount
        ? '  <div class="total-row is-discount"><span>Discount (' + promo.code + ')</span><span>&minus;' + money2(discount) + "</span></div>"
        : "",
      '  <div class="total-row is-grand"><span>Total</span><span>' + money2(afterDiscount) + "</span></div>",
      "</div>",
      '<a class="btn btn--primary btn--block" href="checkout.html">Continue to checkout</a>',
      '<p class="micro">Taxes calculated at checkout. Demo store — no payment taken.</p>'
    ].join("");
  }

  function openCart() {
    ensureDrawer();
    renderCart();
    drawer.classList.add("is-open");
    $(".cart", drawer).setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    const close = $("[data-close-cart].icon-btn", drawer);
    if (close) close.focus();
  }

  function closeCart() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    $(".cart", drawer).setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  /* -------------------------------------------------------
     UI helpers
     ------------------------------------------------------- */
  let toastTimer = null;
  function toast(message) {
    const el = $("[data-toast]");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
  }

  function updateBadges() {
    const count = cartCount();
    $$("[data-cart-count]").forEach((el) => {
      el.textContent = count;
      el.setAttribute("aria-label", count + " items in bag");
    });
    updateStickyBar();
  }

  function updateStickyBar() {
    const bar = $("[data-sticky-bar]");
    if (!bar) return;
    const count = cartCount();
    const total = Math.max(0, cartSubtotal() - discountFor(cartSubtotal()));
    $("[data-sticky-count]", bar).textContent = count + (count === 1 ? " item" : " items");
    $("[data-sticky-total]", bar).textContent = money2(total);
    const show = count > 0;
    bar.classList.toggle("is-visible", show);
    document.body.classList.toggle("has-sticky-bar", show);
  }

  function renderAll() {
    updateBadges();
    renderCart();
    if (document.body.matches("[data-checkout-page]")) renderCheckoutSummary();
  }

  /* -------------------------------------------------------
     Reveal + header + misc
     ------------------------------------------------------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  function initHeader() {
    const header = $("[data-header]");
    const onScroll = () => {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const toggle = $(".nav-toggle");
    const nav = $("#nav");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });
      nav.addEventListener("click", (event) => {
        if (event.target.matches("a")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  }

  function initCountdown() {
    const el = $("[data-countdown]");
    if (!el) return;

    function nextClose() {
      const now = new Date();
      const d = new Date(now);
      // Thursday 18:00
      const day = d.getDay();
      let diff = (4 - day + 7) % 7;
      if (diff === 0 && (now.getHours() > 18 || (now.getHours() === 18 && now.getMinutes() > 0))) {
        diff = 7;
      }
      d.setDate(d.getDate() + diff);
      d.setHours(18, 0, 0, 0);
      return d;
    }

    let target = nextClose();

    function tick() {
      let ms = target - new Date();
      if (ms <= 0) {
        target = nextClose();
        ms = target - new Date();
      }
      const total = Math.floor(ms / 1000);
      const days = Math.floor(total / 86400);
      const hours = Math.floor((total % 86400) / 3600);
      const mins = Math.floor((total % 3600) / 60);
      const secs = total % 60;
      el.textContent =
        days + "d " + String(hours).padStart(2, "0") + "h " +
        String(mins).padStart(2, "0") + "m " + String(secs).padStart(2, "0") + "s";
    }

    tick();
    setInterval(tick, 1000);
  }

  function initLeadForm() {
    const form = $("[data-lead-form]");
    if (!form) return;

    const emailInput = $("#lead-email", form);
    const errorEl = $('[data-error-for="lead-email"]');
    const success = $("[data-lead-success]");
    const saved = readJSON(LEAD_KEY, null);
    if (saved && saved.email && emailInput) emailInput.value = saved.email;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = (emailInput.value || "").trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      if (!valid) {
        emailInput.setAttribute("aria-invalid", "true");
        if (errorEl) errorEl.textContent = "That email doesn't look quite right.";
        emailInput.focus();
        return;
      }
      emailInput.removeAttribute("aria-invalid");
      if (errorEl) errorEl.textContent = "";
      writeJSON(LEAD_KEY, { email: email, createdAt: new Date().toISOString() });
      form.hidden = true;
      if (success) {
        success.hidden = false;
        const btn = $("a.btn", success);
        if (btn) btn.focus();
      }
      toast("You're in. Code FIRST5 is yours.");
    });

    emailInput.addEventListener("input", () => {
      emailInput.removeAttribute("aria-invalid");
      if (errorEl) errorEl.textContent = "";
    });
  }

  /* -------------------------------------------------------
     Menu page
     ------------------------------------------------------- */
  function productCardHTML(p) {
    const unitLabel = p.unit === "mo" ? "/ month" : "/ " + p.unit;
    const tags = [];
    if (p.cats.includes("vegan")) tags.push('<span class="tag tag--vegan">Vegan</span>');
    if (p.cats.includes("gf")) tags.push('<span class="tag tag--gf">Gluten-friendly</span>');
    if (p.cats.includes("boxes")) tags.push('<span class="tag">Gift-ready</span>');
    if (p.cats.includes("subscribe")) tags.push('<span class="tag">Subscription</span>');

    return [
      '<article class="menu-card" data-cats="' + p.cats.join(" ") + '">',
      '  <div class="product-art">',
      '    <div class="cookie ' + p.art + '"></div>',
      p.badge ? '    <span class="badge' + (p.badge === "Sells out" ? " badge--alt" : "") + '">' + p.badge + "</span>" : "",
      "  </div>",
      "  <h3>" + p.name + "</h3>",
      '  <p class="desc">' + p.desc + "</p>",
      tags.length ? '  <div class="tags">' + tags.join("") + "</div>" : "",
      '  <div class="menu-card-foot">',
      '    <span class="price">' + money(p.price) + ' <small>' + unitLabel + "</small></span>",
      '    <button class="add-btn" type="button" data-add="' + p.id + '">Add to bag</button>',
      "  </div>",
      "</article>"
    ].join("");
  }

  function initMenu() {
    const grid = $("[data-menu-grid]");
    if (!grid) return;

    grid.innerHTML = PRODUCTS.map(productCardHTML).join("");

    const filters = $$("[data-filter]");
    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        filters.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        $$(".menu-card", grid).forEach((card) => {
          const cats = (card.dataset.cats || "").split(" ");
          const show =
            filter === "all" ||
            (filter === "vegan" && (cats.includes("vegan") || cats.includes("gf"))) ||
            cats.includes(filter);
          card.hidden = !show;
        });
      });
    });
  }

  /* Adds work anywhere on the page, including the Sampler button
     outside the product grid. */
  function initAddButtons() {
    document.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-add]");
      if (!btn) return;
      const id = btn.dataset.add;
      const product = productById(id);
      if (!product) return;

      addToCart(id);
      toast(product.name + " added to your bag");

      if (!btn.dataset.originalText) btn.dataset.originalText = btn.textContent;
      btn.classList.add("is-added");
      btn.textContent = "Added ✓";
      clearTimeout(btn._resetTimer);
      btn._resetTimer = setTimeout(() => {
        btn.textContent = btn.dataset.originalText;
        btn.classList.remove("is-added");
      }, 1300);
    });
  }

  /* -------------------------------------------------------
     Checkout page
     ------------------------------------------------------- */
  function bakeDates(count) {
    const out = [];
    const cursor = new Date();
    cursor.setDate(cursor.getDate() + 2);
    cursor.setHours(0, 0, 0, 0);
    const allowed = [2, 4, 6]; // Tue, Thu, Sat
    let guard = 0;
    while (out.length < count && guard < 60) {
      if (allowed.includes(cursor.getDay())) {
        out.push(new Date(cursor));
      }
      cursor.setDate(cursor.getDate() + 1);
      guard++;
    }
    return out;
  }

  function formatDate(d) {
    return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  }

  function addonOn() {
    return localStorage.getItem(ADDON_KEY) === "1";
  }

  function setAddon(on) {
    if (on) localStorage.setItem(ADDON_KEY, "1");
    else localStorage.removeItem(ADDON_KEY);
    document.dispatchEvent(new CustomEvent("cart:change"));
  }

  function currentFulfillment() {
    const checked = $('input[name="fulfillment"]:checked');
    return checked ? checked.value : "delivery";
  }

  function orderTotals() {
    const subtotal = cartSubtotal();
    const discount = discountFor(subtotal);
    const afterDiscount = Math.max(0, subtotal - discount);
    const fulfillment = currentFulfillment();
    const delivery =
      fulfillment === "delivery" && afterDiscount < FREE_DELIVERY_AT ? DELIVERY_FEE : 0;
    const addon = addonOn() ? 34 : 0;
    return {
      subtotal: subtotal,
      discount: discount,
      afterDiscount: afterDiscount,
      delivery: delivery,
      addon: addon,
      total: afterDiscount + delivery + addon
    };
  }

  function updateCheckoutBar() {
    const bar = $("[data-checkout-bar]");
    if (!bar) return;
    const has = cartCount() > 0;
    bar.classList.toggle("is-visible", has);
    document.body.classList.toggle("has-sticky-bar", has);
    const totalEl = $("[data-checkout-total]", bar);
    if (totalEl) totalEl.textContent = money2(orderTotals().total);
  }

  function renderCheckoutSummary() {
    const layout = $("[data-checkout-layout]");
    if (!layout) return;
    updateCheckoutBar();

    const cart = getCart();
    const itemsEl = $("[data-summary-items]");
    const rowsEl = $("[data-summary-rows]");
    const submitBtn = $("[data-place-order]");

    if (!cart.length) {
      if (submitBtn) submitBtn.disabled = true;
      if (itemsEl) {
        itemsEl.innerHTML =
          '<p style="font-size:.85rem;color:var(--cocoa-soft)">Your bag is empty. <a href="menu.html" style="text-decoration:underline">Pick some cookies</a> first.</p>';
      }
      if (rowsEl) rowsEl.innerHTML = "";
      return;
    }

    if (submitBtn) submitBtn.disabled = false;

    itemsEl.innerHTML = cart
      .map((line) => {
        const p = productById(line.id);
        return [
          '<div class="summary-item">',
          '  <div class="summary-item-art"><div class="cookie ' + p.art + '"></div></div>',
          "  <div><h3>" + p.name + "</h3>",
          '  <span class="q">' + line.qty + " × " + money(p.price) + (p.unit === "mo" ? "/mo" : "") + "</span></div>",
          '  <span class="p">' + money2(p.price * line.qty) + "</span>",
          "</div>"
        ].join("");
      })
      .join("");

    const t = orderTotals();
    const promo = getPromo();
    const rows = [
      '<div class="total-row"><span>Subtotal</span><span>' + money2(t.subtotal) + "</span></div>"
    ];
    if (t.discount) {
      rows.push(
        '<div class="total-row is-discount"><span>Discount (' + promo.code + ")</span><span>&minus;" +
          money2(t.discount) + "</span></div>"
      );
    }
    if (t.addon) {
      rows.push(
        '<div class="total-row"><span>Cookie of the Month (first box)</span><span>' + money2(t.addon) + "</span></div>"
      );
    }
    rows.push(
      '<div class="total-row"><span>' +
        (currentFulfillment() === "pickup" ? "Pickup" : "Local delivery") +
        "</span><span>" +
        (t.delivery ? money2(t.delivery) : "Free") +
        "</span></div>"
    );
    rows.push(
      '<div class="total-row is-grand"><span>Total</span><span>' + money2(t.total) + "</span></div>"
    );

    rowsEl.innerHTML = rows.join("");
    if (submitBtn) submitBtn.textContent = "Place order · " + money2(t.total);
  }

  function setFieldError(name, message) {
    const field = $('[data-error-for="' + name + '"]');
    const input = $('[name="' + name + '"]');
    if (field) field.textContent = message || "";
    if (input) {
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
  }

  function clearErrors(form) {
    $$(".field-error", form).forEach((el) => (el.textContent = ""));
    $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid"));
  }

  function initCheckout() {
    const form = $("[data-checkout-form]");
    if (!form) return;

    // Dates
    const dateSelect = $("#orderDate");
    if (dateSelect) {
      bakeDates(6).forEach((d, i) => {
        const opt = document.createElement("option");
        opt.value = d.toISOString();
        opt.textContent = formatDate(d) + (i === 0 ? " (first available)" : "");
        dateSelect.appendChild(opt);
      });
    }

    // Prefill email from lead magnet
    const lead = readJSON(LEAD_KEY, null);
    if (lead && lead.email) {
      const email = form.elements.email;
      if (email && !email.value) email.value = lead.email;
    }

    // Add-on
    const addon = $("[data-addon]");
    if (addon) {
      addon.checked = addonOn();
      addon.addEventListener("change", () => {
        setAddon(addon.checked);
        renderCheckoutSummary();
      });
    }

    // Fulfillment switch
    $$('input[name="fulfillment"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        const addressFields = $("[data-address-fields]");
        const isDelivery = currentFulfillment() === "delivery";
        if (addressFields) addressFields.hidden = !isDelivery;
        ["street", "city", "zip"].forEach((name) => {
          const input = form.elements[name];
          if (input && !isDelivery) {
            input.value = "";
            setFieldError(name, "");
          }
        });
        renderCheckoutSummary();
      });
    });

    // Promo edit link
    const promoLine = $("[data-promo-line]");
    if (promoLine) {
      const promo = getPromo();
      if (promo) {
        promoLine.innerHTML =
          'Code <strong>' + promo.code + "</strong> applied · <button type=\"button\" data-clear-promo style=\"background:none;border:0;padding:0;text-decoration:underline;font:inherit\">remove</button>";
      }
    }
    form.addEventListener("click", (event) => {
      if (event.target.closest("[data-clear-promo]")) {
        setPromo("");
        renderCheckoutSummary();
        toast("Promo removed");
      }
    });

    // Clear errors as the user types
    form.addEventListener("input", (event) => {
      if (event.target.name) setFieldError(event.target.name, "");
    });

    renderCheckoutSummary();
    document.addEventListener("cart:change", renderCheckoutSummary);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearErrors(form);

      const get = (name) => (form.elements[name] ? String(form.elements[name].value).trim() : "");
      const values = {
        firstName: get("firstName"),
        lastName: get("lastName"),
        email: get("email"),
        phone: get("phone"),
        notes: get("notes"),
        street: get("street"),
        city: get("city"),
        zip: get("zip"),
        date: get("date"),
        fulfillment: currentFulfillment(),
        payment: (form.elements.payment && form.elements.payment.value) || "later"
      };

      let ok = true;
      const fail = (name, message) => {
        setFieldError(name, message);
        ok = false;
      };

      if (!values.firstName) fail("firstName", "First name is required.");
      if (!values.lastName) fail("lastName", "Last name is required.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email))
        fail("email", "Enter a valid email for your confirmation.");
      if (values.phone.replace(/\D/g, "").length < 7)
        fail("phone", "Enter a phone number we can reach you on.");
      if (!values.date) fail("date", "Choose a bake day.");

      if (values.fulfillment === "delivery") {
        if (!values.street) fail("street", "Street address is required for delivery.");
        if (!values.city) fail("city", "City is required.");
        if (!/^\d{4,6}$/.test(values.zip)) fail("zip", "Enter a valid ZIP code.");
      }

      if (!getCart().length) {
        toast("Your bag is empty.");
        ok = false;
      }

      if (!ok) {
        const first = $("[aria-invalid]", form);
        if (first) {
          first.focus();
          first.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }

      const t = orderTotals();
      const cart = getCart();
      const order = {
        id: "GC-" + Date.now().toString(36).toUpperCase().slice(-6),
        createdAt: new Date().toISOString(),
        items: cart.map((line) => {
          const p = productById(line.id);
          return { id: p.id, name: p.name, price: p.price, unit: p.unit, qty: line.qty };
        }),
        totals: t,
        promo: getPromo() ? getPromo().code : null,
        addon: addonOn(),
        customer: values,
        date: values.date
      };

      writeJSON(ORDER_KEY, order);
      saveCart([]);
      setPromo("");
      localStorage.removeItem(ADDON_KEY);
      window.location.href = "thank-you.html";
    });

    const btn = $("[data-place-order]");
    if (btn) btn.addEventListener("click", () => {}); // submit handled by form
  }

  /* -------------------------------------------------------
     Thank you page
     ------------------------------------------------------- */
  function referralCode() {
    let code = localStorage.getItem("gc_ref");
    if (!code) {
      const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
      let out = "";
      for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
      code = "GC" + out;
      localStorage.setItem("gc_ref", code);
    }
    return code;
  }

  function initThankYou() {
    const root = $("[data-thanks]");
    if (!root) return;

    const order = readJSON(ORDER_KEY, null);
    if (!order || !order.items) {
      const head = $("[data-thanks-head]");
      if (head) head.hidden = true;
      root.innerHTML = [
        '<div class="empty-state" style="grid-column:1/-1">',
        '  <div class="cookie" style="position:relative;width:80px;height:80px"></div>',
        "  <h2 style=\"font-size:1.5rem\">No order found</h2>",
        "  <p style=\"color:var(--cocoa-soft);font-size:.9rem\">This page shows your confirmation after checkout. Start with a box.</p>",
        '  <a class="btn btn--primary" href="menu.html">Browse the menu</a>',
        "</div>"
      ].join("");
      return;
    }

    $("[data-order-id]").textContent = order.id;
    $("[data-order-name]").textContent = order.customer.firstName;
    const emailEl = $("[data-order-email]");
    if (emailEl) emailEl.textContent = order.customer.email;

    const dateLabel = order.date
      ? formatDate(new Date(order.date))
      : "the next bake day";
    $("[data-order-date]").textContent = dateLabel;
    $("[data-order-fulfillment]").textContent =
      order.customer.fulfillment === "pickup"
        ? "Pickup at the kitchen, 10am–2pm"
        : "Local delivery, afternoon";

    $("[data-order-items]").innerHTML = order.items
      .map(
        (item) =>
          '<div class="order-item"><span>' +
          item.qty + " × " + item.name +
          '</span><span>' + money2(item.price * item.qty) + "</span></div>"
      )
      .join("");

    const t = order.totals;
    const rows = [
      '<div class="total-row"><span>Subtotal</span><span>' + money2(t.subtotal) + "</span></div>"
    ];
    if (t.discount) {
      rows.push('<div class="total-row is-discount"><span>Discount</span><span>&minus;' + money2(t.discount) + "</span></div>");
    }
    if (t.addon) {
      rows.push('<div class="total-row"><span>Cookie of the Month</span><span>' + money2(t.addon) + "</span></div>");
    }
    rows.push('<div class="total-row"><span>Delivery</span><span>' + (t.delivery ? money2(t.delivery) : "Free") + "</span></div>");
    rows.push('<div class="total-row is-grand"><span>Total</span><span>' + money2(t.total) + "</span></div>");
    $("[data-order-totals]").innerHTML = rows.join("");

    const code = referralCode();
    const codeEl = $("[data-ref-code]");
    if (codeEl) codeEl.textContent = code;

    const copyBtn = $("[data-copy-ref]");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const text = "Use code " + code + " for $5 off your first Golden Crumb order.";
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = "Copied";
          setTimeout(() => (copyBtn.textContent = "Copy"), 1800);
        } catch (err) {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
          copyBtn.textContent = "Copied";
          setTimeout(() => (copyBtn.textContent = "Copy"), 1800);
        }
      });
    }
  }

  /* -------------------------------------------------------
     Boot
     ------------------------------------------------------- */
  function init() {
    initHeader();
    initReveal();
    initCountdown();
    initLeadForm();
    initMenu();
    initAddButtons();
    initCheckout();
    initThankYou();
    renderAll();

    document.addEventListener("click", (event) => {
      if (event.target.closest("[data-open-cart]")) {
        event.preventDefault();
        openCart();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeCart();
    });

    document.addEventListener("cart:change", () => {
      updateBadges();
      renderCart();
      if (document.body.matches("[data-checkout-page]")) renderCheckoutSummary();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
