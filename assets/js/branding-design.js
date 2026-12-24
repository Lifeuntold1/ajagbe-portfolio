// Branding & Design Service Page — ES2026 Module
// Single source of truth: ./data/catalogue.json + ./data/image-alt.json

const CONTACTS = Object.freeze({
  whatsappDigits: "2348140994000",
  whatsappDisplay: "+234 814 099 4000",
  email: "ajagbeemmanueloluwatobi@gmail.com",
  ownerName: "Ajagbe Emmanuel Oluwatobi",
});

const STORAGE_KEY = "bd_cart_v3";

const BUNDLES = [
  {
    id: "wedding",
    label: "Wedding",
    title: "Wedding souvenir set",
    summary: "Coordinated keepsakes for reception tables, guests, and bridal teams.",
    image: "images/souvenir-bag/01.jpg",
    slugs: ["souvenir-bag", "jotter-notebook", "branded-pen", "hand-fan", "thank-you-card", "invitation-card", "table-card", "gift-box", "ceramic-mug", "custom-t-shirt-dtf"],
  },
  {
    id: "birthday",
    label: "Birthday",
    title: "Birthday print pack",
    summary: "Wearables, backdrops, and table pieces built around one theme and colour.",
    image: "images/custom-t-shirt-dtf/01.jpg",
    slugs: ["custom-t-shirt-dtf", "photo-frame", "cake-topper", "invitation-card", "event-backdrop", "branded-cap", "souvenir-bag", "thank-you-card", "keyholder"],
  },
  {
    id: "church",
    label: "Church",
    title: "Church & fellowship pack",
    summary: "Durable shirts, programmes, banners, and gift packs for conferences and anniversaries.",
    image: "images/event-programme/01.jpg",
    slugs: ["custom-t-shirt-dtf", "event-programme", "flex-banner", "wristband", "branded-towel", "jotter-notebook", "branded-pen", "souvenir-bag", "roll-up-banner"],
  },
  {
    id: "school",
    label: "School",
    title: "School & campus pack",
    summary: "Uniform branding, ID sets, jotters, and awards ready for sessions and events.",
    image: "images/id-card-lanyard/01.jpg",
    slugs: ["id-card-lanyard", "jotter-notebook", "branded-pen", "award-plaque", "custom-t-shirt-dtf", "badge", "branded-cap", "tote-bag", "water-bottle"],
  },
  {
    id: "business",
    label: "Corporate",
    title: "Corporate & brand pack",
    summary: "Client-ready stationery, roll-up displays, drinkware, and staff apparel.",
    image: "images/roll-up-banner/01.jpg",
    slugs: ["roll-up-banner", "branded-paper-bag", "branded-cap", "ceramic-mug", "flyer", "branded-pen", "diary", "id-card-lanyard", "steel-flask", "gift-box"],
  },
  {
    id: "memorial",
    label: "Memorial",
    title: "Memorial & celebration of life",
    summary: "Respectful programmes, framed portraits, hand fans, and keepsake shirts.",
    image: "images/photo-frame/01.jpg",
    slugs: ["event-programme", "photo-frame", "hand-fan", "custom-t-shirt-dtf", "flex-banner", "souvenir-bag", "thank-you-card", "branded-towel", "jotter-notebook"],
  },
  {
    id: "graduation",
    label: "Graduation",
    title: "Graduation & convocation",
    summary: "Shirts, hoodies, framed portraits, mugs, and plaques to mark the milestone.",
    image: "images/custom-hoodie/01.jpg",
    slugs: ["custom-hoodie", "custom-t-shirt-dtf", "award-plaque", "photo-frame", "ceramic-mug", "jotter-notebook", "branded-cap", "keyholder", "gift-box"],
  },
];

const SHIRT_COLOURS = [
  { id: "black", label: "Black", hex: "#171717", ink: "#FAF7F0", img: "images/custom-t-shirt-dtf/01.jpg" },
  { id: "white", label: "White", hex: "#F4F4F0", ink: "#141414", img: "images/custom-t-shirt-dtf/02.jpg" },
  { id: "forest", label: "Deep Green", hex: "#0E4D38", ink: "#FAF7F0", img: "images/custom-t-shirt-dtf/03.jpg" },
  { id: "navy", label: "Charcoal", hex: "#2A303B", ink: "#FAF7F0", img: "images/custom-t-shirt-dtf/04.jpg" },
  { id: "sand", label: "Sand", hex: "#D8CBB3", ink: "#1C1B17", img: "images/custom-t-shirt-dtf/05.jpg" },
];

const HERO_TILES = [
  { slug: "custom-t-shirt-dtf", n: "01" },
  { slug: "custom-hoodie", n: "01" },
  { slug: "jotter-notebook", n: "01" },
  { slug: "ceramic-mug", n: "01" },
  { slug: "roll-up-banner", n: "01" },
  { slug: "photo-frame", n: "01" },
  { slug: "souvenir-bag", n: "01" },
  { slug: "branded-cap", n: "01" },
  { slug: "flyer", n: "01" },
];

const MARQUEE_SLUGS = [
  "custom-t-shirt-dtf",
  "souvenir-bag",
  "ceramic-mug",
  "jotter-notebook",
  "photo-frame",
  "branded-cap",
  "roll-up-banner",
  "custom-hoodie",
  "branded-paper-bag",
  "gift-box",
];

const state = {
  catalogue: null,
  items: [],
  itemMap: new Map(),
  altMap: new Map(),
  filtered: [],
  showAll: true,
  search: "",
  category: "All",
  occasion: "all",
  sort: "featured",
  bundleId: "wedding",
  cart: loadCart(),
  channel: "whatsapp",
  motionOn: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  lowData: false,
  detail: {
    slug: null,
    designIdx: 0,
    prevDesignIdx: 0,
    variantIdx: 0,
    qty: 1,
    compare: false,
    opener: null,
  },
  lightbox: {
    slug: null,
    idx: 0,
    zoomed: false,
    opener: null,
    touchStartX: 0,
  },
  config: {
    colour: SHIRT_COLOURS[0],
    size: "a4",
    sides: "front",
    qty: 1,
    text: "YOUR TEXT HERE",
    textColour: "#FAF7F0",
    font: "Bricolage Grotesque, sans-serif",
    photoUrl: null,
    deadline: "",
  },
  lastRemoved: null,
  toastTimer: null,
  curtainTimer: null,
};

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

const $ = (id) => document.getElementById(id);

function fmtNgn(val) {
  return naira.format(Number(val) || 0);
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Storage unavailable
  }
  updateCartBadges();
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getItemImages(slug) {
  const rows = state.altMap.get(slug);
  if (rows?.length) return rows;
  return [1, 2, 3, 4, 5].map((i) => ({
    src: `images/${slug}/0${i}.jpg`,
    alt: `Sample design ${i} for ${slug.replace(/-/g, " ")}`,
    w: 800,
    h: 600,
  }));
}

function priceLabel(item) {
  if (item.quote_only) return "Quote only";
  const base = fmtNgn(item.starting_price_ngn);
  const blankNote = item.blank === "separate" ? " (print only, blank separate)" : "";
  return `From ${base}${blankNote}`;
}

function updateCartBadges() {
  const totalQty = state.cart.reduce((sum, l) => sum + (Number(l.qty) || 0), 0);
  const countEl = $("bdCartCount");
  const mCountEl = $("bdMobileCartCount");
  if (countEl) {
    countEl.textContent = String(totalQty);
    countEl.classList.remove("is-pop");
    void countEl.offsetWidth;
    if (totalQty > 0) countEl.classList.add("is-pop");
  }
  if (mCountEl) mCountEl.textContent = String(totalQty);
}

function showToast(msg, actionLabel = "", actionFn = null, duration = 4200) {
  const toast = $("bdToast");
  if (!toast) return;
  toast.replaceChildren();
  const span = document.createElement("span");
  span.textContent = msg;
  toast.appendChild(span);
  if (actionLabel && actionFn) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = actionLabel;
    btn.addEventListener("click", () => {
      hideToast();
      actionFn();
    });
    toast.appendChild(btn);
  }
  toast.classList.add("is-open");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(hideToast, duration);
}

function hideToast() {
  $("bdToast")?.classList.remove("is-open");
}

/* --------------------------------------------------------------------------
   MOTION CONTROLS (Motion on/off, Low data, Hero Curtain Unveil, Parallax)
   -------------------------------------------------------------------------- */
function applyMotionFlags() {
  document.body.classList.toggle("motion-on", state.motionOn && !state.lowData);
  document.body.classList.toggle("low-data", state.lowData);

  const pauseBtn = $("bdPauseMotionBtn");
  if (pauseBtn) {
    pauseBtn.setAttribute("aria-pressed", state.motionOn ? "false" : "true");
    pauseBtn.textContent = state.motionOn ? "Pause motion" : "Resume motion";
  }
  const lowBtn = $("bdLowDataBtn");
  if (lowBtn) {
    lowBtn.setAttribute("aria-pressed", state.lowData ? "true" : "false");
    lowBtn.textContent = state.lowData ? "Low data: On" : "Low data mode";
  }
}

function replayHeroCurtains() {
  const stage = $("bdStageCard");
  if (!stage || !state.motionOn || state.lowData) return;
  stage.classList.remove("is-unveiling");
  void stage.offsetWidth;
  stage.classList.add("is-unveiling");
  clearTimeout(state.curtainTimer);
  state.curtainTimer = setTimeout(() => {
    stage.classList.remove("is-unveiling");
  }, 2400);
}

function initHeroAndParallax() {
  const collage = $("bdHeroCollage");
  if (collage) {
    collage.innerHTML = HERO_TILES.map((t, i) => {
      const imgs = getItemImages(t.slug);
      const img = imgs[0];
      return `<div class="bd-hero-tile" style="--tile-i:${i}"><img src="${img.src}" alt="" width="400" height="300" loading="eager" decoding="async"></div>`;
    }).join("");
  }

  const stage = $("bdStageCard");
  const mobileBar = $("bdMobileBar");

  if (stage && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          replayHeroCurtains();
          mobileBar?.classList.add("is-hidden");
        } else if (!isAnySheetOpen()) {
          mobileBar?.classList.remove("is-hidden");
        }
      }
    }, { threshold: 0.3 });
    io.observe(stage);
  } else {
    replayHeroCurtains();
  }

  // rAF-throttled capped parallax
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!state.motionOn || state.lowData || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      const gridY = Math.min(31, y * 0.045);
      const stageY = -Math.min(18, y * 0.02);
      collage?.style.setProperty("--bd-parallax-grid", `${gridY.toFixed(1)}px`);
      $("bdStageWrap")?.style.setProperty("--bd-parallax-stage", `${stageY.toFixed(1)}px`);
      ticking = false;
    });
  }, { passive: true });

  // Magnetic hero primary CTA (fine pointer desktop only, max 6px)
  if (window.matchMedia("(pointer: fine)").matches) {
    const mag = $("bdHeroBrowseBtn");
    if (mag) {
      mag.addEventListener("pointermove", (e) => {
        if (!state.motionOn || state.lowData) return;
        const r = mag.getBoundingClientRect();
        const dx = Math.max(-6, Math.min(6, (e.clientX - (r.left + r.width / 2)) * 0.12));
        const dy = Math.max(-6, Math.min(6, (e.clientY - (r.top + r.height / 2)) * 0.12));
        mag.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      mag.addEventListener("pointerleave", () => {
        mag.style.transform = "";
      });
    }
  }
}

/* --------------------------------------------------------------------------
   MARQUEE STRIP
   -------------------------------------------------------------------------- */
function renderMarquee() {
  const track = $("bdMarqueeTrack");
  if (!track) return;
  const items = MARQUEE_SLUGS.map((slug) => state.itemMap.get(slug)).filter(Boolean);
  const markup = items.map((item) => {
    const img = getItemImages(item.slug)[0];
    return `<button type="button" class="bd-marquee-item" data-open-item="${escapeHtml(item.slug)}">
      <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" width="170" height="128" loading="lazy" decoding="async">
      <span>${escapeHtml(item.name)}</span>
    </button>`;
  }).join("");
  track.innerHTML = markup + markup;

  track.querySelectorAll("[data-open-item]").forEach((btn) => {
    btn.addEventListener("click", () => openDetail(btn.dataset.openItem, btn));
  });
}

/* --------------------------------------------------------------------------
   OCCASION BUNDLES
   -------------------------------------------------------------------------- */
function renderBundleTabs() {
  const rail = $("bdBundleTabs");
  if (!rail) return;
  rail.innerHTML = BUNDLES.map((b) =>
    `<button type="button" class="bd-tab-btn${b.id === state.bundleId ? " is-active" : ""}" role="tab" aria-selected="${b.id === state.bundleId}" data-bundle="${b.id}">${escapeHtml(b.label)}</button>`
  ).join("");
  rail.querySelectorAll("[data-bundle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bundleId = btn.dataset.bundle;
      renderBundleTabs();
      renderBundlePanel(true);
    });
  });
}

function renderBundlePanel(animate = false) {
  const panel = $("bdBundlePanel");
  const bundle = BUNDLES.find((b) => b.id === state.bundleId) ?? BUNDLES[0];
  if (!panel || !bundle) return;

  const listItems = bundle.slugs.map((s) => state.itemMap.get(s)).filter(Boolean);
  panel.innerHTML = `
    <div class="bd-bundle-media">
      <img src="${escapeHtml(bundle.image)}" alt="Sample design preview for ${escapeHtml(bundle.title)}" width="640" height="480" loading="lazy" decoding="async">
    </div>
    <div>
      <h3 class="bd-h2" style="font-size: clamp(1.35rem, 2.5vw, 1.85rem);">${escapeHtml(bundle.title)}</h3>
      <p class="bd-lead" style="font-size: 0.96rem;">${escapeHtml(bundle.summary)}</p>
      <ul class="bd-bundle-list">
        ${listItems.map((it) => `<li><span>${escapeHtml(it.name)}</span><span class="mono-sm" style="color:var(--accent);">${escapeHtml(it.quote_only ? "Quote only" : `From ${fmtNgn(it.starting_price_ngn)}`)}</span></li>`).join("")}
      </ul>
      <div style="display:flex; flex-wrap:wrap; gap:10px;">
        <button type="button" class="bd-btn bd-btn-primary bd-btn-sm" id="bdAddBundleBtn">Add bundle at MOQ</button>
        <button type="button" class="bd-btn bd-btn-secondary bd-btn-sm" id="bdFilterBundleBtn">See matching items</button>
      </div>
    </div>
  `;

  if (animate && state.motionOn && !state.lowData) {
    panel.classList.remove("is-swapping");
    void panel.offsetWidth;
    panel.classList.add("is-swapping");
  }

  $("bdAddBundleBtn")?.addEventListener("click", () => {
    for (const it of listItems) {
      addToCart(it, 0, 0, it.moq || 1, { occasion: bundle.label });
    }
    showToast(`${bundle.label} set added (${listItems.length} items).`, "View cart", openCart);
  });

  $("bdFilterBundleBtn")?.addEventListener("click", () => {
    state.occasion = bundle.id;
    const sel = $("bdOccasionSelect");
    if (sel) sel.value = bundle.id;
    applyFilters();
    $("catalogue")?.scrollIntoView({ behavior: "smooth" });
  });
}

/* --------------------------------------------------------------------------
   CATALOGUE, FILTERS, 3D FLIP & TILT
   -------------------------------------------------------------------------- */
function renderFeaturedShirt() {
  const el = $("bdFeatureShirt");
  const shirt = state.itemMap.get("custom-t-shirt-dtf");
  if (!el || !shirt) return;
  const img = getItemImages(shirt.slug)[0];
  el.innerHTML = `
    <div class="bd-feature-shirt-img">
      <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" width="640" height="480" loading="lazy" decoding="async">
    </div>
    <div>
      <span class="bd-eyebrow">Popular item · Print only, blank separate</span>
      <h3 class="bd-h2" style="font-size: clamp(1.35rem, 2.4vw, 1.8rem);">${escapeHtml(shirt.name)}</h3>
      <p class="bd-lead" style="font-size: 0.94rem;">${escapeHtml(shirt.description)} Production: ${escapeHtml(shirt.production_time)}.</p>
      <div class="bd-price-mini-grid">
        ${shirt.variants.map((v) => `<div class="bd-price-mini"><small>${escapeHtml(v.label)}</small><strong>${fmtNgn(v.price_ngn)}</strong></div>`).join("")}
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:10px;">
        <button type="button" class="bd-btn bd-btn-primary bd-btn-sm" id="bdFeatureShirtDetail">See 5 printed designs</button>
      </div>
    </div>
  `;
  $("bdFeatureShirtDetail")?.addEventListener("click", (e) => openDetail(shirt.slug, e.currentTarget));
}

function renderCategoryChips() {
  const rail = $("bdCategoryChips");
  if (!rail || !state.catalogue) return;
  const cats = ["All", ...(state.catalogue.meta.categories || [])];
  rail.innerHTML = cats.map((c) =>
    `<button type="button" class="bd-chip${c === state.category ? " is-active" : ""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
  ).join("");
  rail.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.cat;
      renderCategoryChips();
      applyFilters();
    });
  });
}

function applyFilters() {
  const q = state.search.trim().toLowerCase();
  let list = state.items.filter((it) => {
    const matchCat = state.category === "All" || it.category === state.category;
    const matchOcc = state.occasion === "all" || (it.occasions || []).includes(state.occasion);
    const matchQ = !q
      || it.name.toLowerCase().includes(q)
      || it.category.toLowerCase().includes(q)
      || (it.description || "").toLowerCase().includes(q)
      || (it.occasions || []).some((o) => o.toLowerCase().includes(q));
    return matchCat && matchOcc && matchQ;
  });

  if (state.sort === "price-asc") {
    list = [...list].sort((a, b) => (a.quote_only ? 9e9 : a.starting_price_ngn) - (b.quote_only ? 9e9 : b.starting_price_ngn));
  } else if (state.sort === "price-desc") {
    list = [...list].sort((a, b) => (b.quote_only ? -1 : b.starting_price_ngn) - (a.quote_only ? -1 : a.starting_price_ngn));
  } else if (state.sort === "name") {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  }

  state.filtered = list;
  renderGrid();
}

function renderGrid() {
  const grid = $("bdGrid");
  const meta = $("bdCatalogueCount");
  const empty = $("bdEmptyState");
  const moreWrap = $("bdShowMoreWrap");
  if (!grid) return;

  const visible = state.showAll ? state.filtered : state.filtered.slice(0, 12);
  if (meta) {
    meta.textContent = `Showing ${visible.length} of ${state.filtered.length} items (sample design images)`;
  }

  if (state.filtered.length === 0) {
    grid.innerHTML = "";
    empty?.removeAttribute("hidden");
    moreWrap?.setAttribute("hidden", "");
    return;
  }

  empty?.setAttribute("hidden", "");
  grid.innerHTML = visible.map((it, idx) => {
    const img = getItemImages(it.slug)[0];
    const unit = it.variants?.[0]?.price_unit || "per unit";
    const priceText = it.quote_only
      ? "Quote only"
      : `From ${fmtNgn(it.starting_price_ngn)} ${escapeHtml(unit)}`;
    return `
      <article class="bd-card-wrap is-pending" style="--card-i:${idx % 12}" data-slug="${escapeHtml(it.slug)}">
        <div class="bd-card-inner">
          <div class="bd-card-face bd-card-front">
            <div class="bd-card-media" data-open-item="${escapeHtml(it.slug)}" role="button" tabindex="0" aria-label="Open ${escapeHtml(it.name)} designs">
              <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" width="${img.w}" height="${img.h}" loading="lazy" decoding="async">
            </div>
            <div class="bd-card-body">
              <span class="bd-card-cat">${escapeHtml(it.category)}</span>
              <h3 class="bd-card-title">${escapeHtml(it.name)}</h3>
              <div class="bd-card-price">${priceText}</div>
              <p class="bd-card-note">MOQ: ${it.moq || 1} &middot; ${escapeHtml(it.production_time || "Confirmed in quote")}${it.blank === "separate" ? " &middot; Blank separate" : ""}</p>
              <div class="bd-card-actions">
                <button type="button" class="bd-btn bd-btn-primary bd-btn-sm" data-quick-add="${escapeHtml(it.slug)}">Quick Add</button>
                <button type="button" class="bd-btn bd-btn-secondary bd-btn-sm" data-open-item="${escapeHtml(it.slug)}">Options</button>
                <button type="button" class="bd-btn bd-btn-secondary bd-btn-sm" data-flip-card>Specs</button>
              </div>
            </div>
          </div>
          <div class="bd-card-face bd-card-back" aria-hidden="true">
            <div>
              <span class="bd-eyebrow" style="color:#F3E8CF;">Specs · ${escapeHtml(it.category)}</span>
              <h3 class="bd-card-title" style="color:#FAF7F0;">${escapeHtml(it.name)}</h3>
              <ul class="bd-spec-list">
                <li><strong>Material</strong>${escapeHtml((it.materials || []).join(", ") || "Confirmed in quote")}</li>
                <li><strong>Print Method</strong>${escapeHtml((it.print_methods || []).join(", ") || "Confirmed in quote")}</li>
                <li><strong>Sizes</strong>${escapeHtml((it.sizes || []).slice(0, 4).join(", ") || "Standard")}</li>
                <li><strong>Production</strong>${escapeHtml(it.production_time || "Confirmed in quote")}</li>
                <li><strong>MOQ</strong>${it.moq || 1} units</li>
              </ul>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="button" class="bd-btn bd-btn-secondary bd-btn-sm" style="color:#FAF7F0; border-color:rgba(250,247,240,.5);" data-flip-back>Flip back</button>
              <button type="button" class="bd-btn bd-btn-primary bd-btn-sm" style="background:#FAF7F0; color:#083626;" data-open-item="${escapeHtml(it.slug)}">Choose design</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("");

  if (moreWrap) {
    if (state.filtered.length > 12 && !state.showAll) {
      moreWrap.removeAttribute("hidden");
      const btn = $("bdShowMoreBtn");
      if (btn) btn.textContent = `Show all ${state.filtered.length} items`;
    } else {
      moreWrap.setAttribute("hidden", "");
    }
  }

  // Card event bindings
  grid.querySelectorAll("[data-open-item]").forEach((el) => {
    const go = () => openDetail(el.dataset.openItem, el);
    el.addEventListener("click", go);
    if (el.getAttribute("role") === "button") {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      });
    }
  });

  grid.querySelectorAll("[data-quick-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const it = state.itemMap.get(btn.dataset.quickAdd);
      if (!it) return;
      addToCart(it, 0, 0, it.moq || 1);
      showToast(`${it.name} added (qty ${it.moq || 1}).`, "View cart", openCart);
    });
  });

  grid.querySelectorAll(".bd-card-wrap").forEach((wrap) => {
    wrap.querySelector("[data-flip-card]")?.addEventListener("click", () => {
      wrap.classList.add("is-flipped");
      wrap.style.transform = "";
      wrap.querySelector(".bd-card-back")?.setAttribute("aria-hidden", "false");
    });
    wrap.querySelector("[data-flip-back]")?.addEventListener("click", () => {
      wrap.classList.remove("is-flipped");
      wrap.querySelector(".bd-card-back")?.setAttribute("aria-hidden", "true");
    });

    if (window.matchMedia("(pointer: fine)").matches) {
      wrap.addEventListener("pointermove", (e) => {
        if (!state.motionOn || state.lowData || wrap.classList.contains("is-flipped")) return;
        const r = wrap.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        wrap.style.transform = `perspective(1100px) rotateY(${(px * 7).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg)`;
      });
      wrap.addEventListener("pointerleave", () => {
        wrap.style.transform = "";
      });
    }
  });

  // Staggered reveal + 2.6s fail-safe
  const cards = [...grid.querySelectorAll(".bd-card-wrap")];
  if (!state.motionOn || state.lowData || !("IntersectionObserver" in window)) {
    cards.forEach((c) => {
      c.classList.remove("is-pending");
      c.classList.add("is-in");
    });
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("is-pending");
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08 });
    cards.forEach((c) => io.observe(c));
    setTimeout(() => {
      cards.forEach((c) => {
        c.classList.remove("is-pending");
        c.classList.add("is-in");
      });
    }, 2600);
  }
}

/* --------------------------------------------------------------------------
   T-SHIRT PRINT CONFIGURATOR
   -------------------------------------------------------------------------- */
function getConfigUnitPrice() {
  const shirt = state.itemMap.get("custom-t-shirt-dtf");
  if (!shirt) return 1000;
  const labelMatch =
    state.config.size === "a3"
      ? state.config.sides === "both" ? "A3 print, front and back" : "A3 print, front only"
      : state.config.sides === "both" ? "A4 print, front and back" : "A4 print, front only";
  const variant = shirt.variants.find((v) => v.label.toLowerCase() === labelMatch.toLowerCase()) || shirt.variants[0];
  return Number(variant.price_ngn) || 1000;
}

function updateConfiguratorUI(animatePrice = true, swapShirt = false) {
  const img = $("bdCfgImg");
  if (img) {
    if (swapShirt) {
      img.src = state.config.colour.img;
      img.classList.remove("is-swapping");
      void img.offsetWidth;
      img.classList.add("is-swapping");
    }
  }

  const zone = $("bdPrintZone");
  if (zone) {
    zone.classList.toggle("is-a3", state.config.size === "a3");
    zone.style.setProperty("--bd-shirt-mask", state.config.colour.hex);
    zone.style.setProperty("--bd-print-ink", state.config.textColour);
    if (state.config.photoUrl) {
      zone.innerHTML = `<img src="${state.config.photoUrl}" alt="Local artwork preview" class="bd-print-zone-img">`;
    } else {
      zone.innerHTML = `<span class="bd-print-zone-text" style="font-family:${escapeHtml(state.config.font)}">${escapeHtml(state.config.text || "YOUR TEXT")}</span>`;
    }
  }

  const unit = getConfigUnitPrice();
  const total = unit * Math.max(1, state.config.qty);
  const priceEl = $("bdCfgPrice");
  if (priceEl) {
    priceEl.textContent = fmtNgn(total);
    if (animatePrice && state.motionOn && !state.lowData) {
      priceEl.classList.remove("is-flipping");
      void priceEl.offsetWidth;
      priceEl.classList.add("is-flipping");
    }
  }

  const breakdown = $("bdCfgBreakdown");
  if (breakdown) {
    breakdown.textContent = `${state.config.size.toUpperCase()} ${state.config.sides === "both" ? "front & back" : "front only"} · ${fmtNgn(unit)} × ${state.config.qty} (print only, blank shirt separate)`;
  }

  const rush = $("bdCfgRushNote");
  if (rush) {
    if (state.config.deadline) {
      const target = new Date(`${state.config.deadline}T00:00:00`);
      const diffDays = Math.ceil((target.getTime() - Date.now()) / 86400000);
      rush.textContent = diffDays <= 2
        ? "Short notice: standard T-shirt production is 2–3 days. Confirm rush availability in quote."
        : "";
    } else {
      rush.textContent = "";
    }
  }
}

function initConfigurator() {
  const swatches = $("bdCfgSwatches");
  if (swatches) {
    swatches.innerHTML = SHIRT_COLOURS.map((c) =>
      `<button type="button" class="bd-swatch${c.id === state.config.colour.id ? " is-active" : ""}" style="background:${c.hex}" data-colour="${c.id}" aria-label="${c.label}" title="${c.label}"></button>`
    ).join("");
    swatches.querySelectorAll("[data-colour]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = SHIRT_COLOURS.find((x) => x.id === btn.dataset.colour);
        if (!c) return;
        state.config.colour = c;
        swatches.querySelectorAll(".bd-swatch").forEach((s) => s.classList.toggle("is-active", s === btn));
        updateConfiguratorUI(false, true);
      });
    });
  }

  document.querySelectorAll("[data-cfg-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.config.size = btn.dataset.cfgSize;
      document.querySelectorAll("[data-cfg-size]").forEach((b) => b.classList.toggle("is-active", b === btn));
      updateConfiguratorUI(true, false);
    });
  });

  document.querySelectorAll("[data-cfg-sides]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.config.sides = btn.dataset.cfgSides;
      document.querySelectorAll("[data-cfg-sides]").forEach((b) => b.classList.toggle("is-active", b === btn));
      updateConfiguratorUI(true, false);
    });
  });

  $("bdCfgText")?.addEventListener("input", (e) => {
    state.config.text = e.target.value;
    state.config.photoUrl = null;
    updateConfiguratorUI(false, false);
  });

  $("bdCfgTextColour")?.addEventListener("input", (e) => {
    state.config.textColour = e.target.value;
    updateConfiguratorUI(false, false);
  });

  $("bdCfgFont")?.addEventListener("change", (e) => {
    state.config.font = e.target.value;
    updateConfiguratorUI(false, false);
  });

  $("bdCfgPhoto")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (state.config.photoUrl) URL.revokeObjectURL(state.config.photoUrl);
    state.config.photoUrl = URL.createObjectURL(file);
    updateConfiguratorUI(false, false);
  });

  $("bdCfgMinus")?.addEventListener("click", () => {
    state.config.qty = Math.max(1, state.config.qty - 1);
    if ($("bdCfgQty")) $("bdCfgQty").value = String(state.config.qty);
    updateConfiguratorUI(true, false);
  });

  $("bdCfgPlus")?.addEventListener("click", () => {
    state.config.qty += 1;
    if ($("bdCfgQty")) $("bdCfgQty").value = String(state.config.qty);
    updateConfiguratorUI(true, false);
  });

  $("bdCfgQty")?.addEventListener("input", (e) => {
    state.config.qty = Math.max(1, Number.parseInt(e.target.value, 10) || 1);
    updateConfiguratorUI(true, false);
  });

  $("bdCfgDeadline")?.addEventListener("change", (e) => {
    state.config.deadline = e.target.value;
    updateConfiguratorUI(false, false);
  });

  $("bdCfgAddBtn")?.addEventListener("click", () => {
    const shirt = state.itemMap.get("custom-t-shirt-dtf");
    if (!shirt) return;
    const labelMatch =
      state.config.size === "a3"
        ? state.config.sides === "both" ? "A3 print, front and back" : "A3 print, front only"
        : state.config.sides === "both" ? "A4 print, front and back" : "A4 print, front only";
    const vIdx = Math.max(0, shirt.variants.findIndex((v) => v.label.toLowerCase() === labelMatch.toLowerCase()));
    addToCart(shirt, SHIRT_COLOURS.indexOf(state.config.colour), vIdx, state.config.qty, {
      colours: state.config.colour.label,
      text: state.config.photoUrl ? "Client photo (attach in chat/email)" : state.config.text,
      deadline: state.config.deadline,
    });
    showToast(`Configured T-shirt added (qty ${state.config.qty}).`, "View cart", openCart);
  });

  updateConfiguratorUI(false, false);
}

/* --------------------------------------------------------------------------
   SHEETS, DETAIL GALLERY & LIGHTBOX
   -------------------------------------------------------------------------- */
function isAnySheetOpen() {
  return $("bdDetailSheet")?.classList.contains("is-open")
    || $("bdCartSheet")?.classList.contains("is-open")
    || $("bdLightbox")?.classList.contains("is-open");
}

function closeAllSheets() {
  $("bdScrim")?.classList.remove("is-open");
  $("bdDetailSheet")?.classList.remove("is-open");
  $("bdCartSheet")?.classList.remove("is-open");
  document.body.style.overflow = "";
  if (state.detail.opener) {
    state.detail.opener.focus?.();
    state.detail.opener = null;
  }
}

function openDetail(slug, opener = null) {
  const item = state.itemMap.get(slug);
  if (!item) return;
  state.detail.slug = slug;
  state.detail.designIdx = 0;
  state.detail.prevDesignIdx = 0;
  state.detail.variantIdx = 0;
  state.detail.qty = item.moq || 1;
  state.detail.compare = false;
  state.detail.opener = opener;

  renderDetailSheet();
  $("bdCartSheet")?.classList.remove("is-open");
  $("bdScrim")?.classList.add("is-open");
  $("bdDetailSheet")?.classList.add("is-open");
  $("bdMobileBar")?.classList.add("is-hidden");
  document.body.style.overflow = "hidden";
  $("bdDetailClose")?.focus();
}

function renderDetailSheet() {
  const item = state.itemMap.get(state.detail.slug);
  if (!item) return;
  const imgs = getItemImages(item.slug);
  const currentImg = imgs[state.detail.designIdx] || imgs[0];
  const prevImg = imgs[state.detail.prevDesignIdx] || imgs[0];
  const variant = item.variants?.[state.detail.variantIdx] || item.variants?.[0];
  const unitPrice = item.quote_only ? 0 : Number(variant?.price_ngn ?? item.starting_price_ngn) || 0;
  const total = unitPrice * state.detail.qty;

  if ($("bdDetailTitle")) $("bdDetailTitle").textContent = item.name;

  const upsells = state.items
    .filter((x) => x.slug !== item.slug && x.occasions?.some((o) => item.occasions?.includes(o)))
    .slice(0, 3);

  const body = $("bdDetailBody");
  if (body) {
    body.innerHTML = `
      <div class="bd-gallery-main" id="bdDetailMainImgWrap" role="button" tabindex="0" aria-label="Tap for full-screen design view">
        <button type="button" class="bd-gallery-nav bd-gallery-prev" id="bdDetailPrev" aria-label="Previous design">&lsaquo;</button>
        <img id="bdDetailMainImg" class="is-burst" src="${escapeHtml(currentImg.src)}" alt="${escapeHtml(currentImg.alt)}" width="${currentImg.w}" height="${currentImg.h}">
        <button type="button" class="bd-gallery-nav bd-gallery-next" id="bdDetailNext" aria-label="Next design">&rsaquo;</button>
      </div>

      <div class="bd-gallery-dots" aria-label="Design slide indicators">
        ${imgs.map((_, i) => `<button type="button" class="bd-gallery-dot${i === state.detail.designIdx ? " is-active" : ""}" data-thumb-idx="${i}" aria-label="Design ${i + 1}"></button>`).join("")}
      </div>

      <div class="bd-thumb-row">
        ${imgs.map((im, i) => `
          <button type="button" class="bd-thumb-btn${i === state.detail.designIdx ? " is-active" : ""}" data-thumb-idx="${i}" aria-label="Select design ${i + 1}">
            <img src="${escapeHtml(im.src)}" alt="${escapeHtml(im.alt)}" width="120" height="120" loading="lazy">
          </button>`).join("")}
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <span class="mono-sm" style="color:var(--muted);">Swipe or tap arrows to view all ${imgs.length} designs. Tap image for full screen.</span>
        <button type="button" class="bd-control-pill" id="bdCompareToggle" aria-pressed="${state.detail.compare}">
          ${state.detail.compare ? "Hide comparison" : "Compare designs"}
        </button>
      </div>

      ${state.detail.compare ? `
        <div class="bd-compare-grid">
          <figure><img src="${escapeHtml(prevImg.src)}" alt="${escapeHtml(prevImg.alt)}"><figcaption>Previous: Option ${state.detail.prevDesignIdx + 1}</figcaption></figure>
          <figure><img src="${escapeHtml(currentImg.src)}" alt="${escapeHtml(currentImg.alt)}"><figcaption>Selected: Option ${state.detail.designIdx + 1}</figcaption></figure>
        </div>` : ""}

      <div>
        <p style="margin:0 0 10px; color:var(--ink-2);">${escapeHtml(item.description)}</p>
        <p class="mono-sm" style="color:var(--muted); margin:0;">
          MOQ: ${item.moq || 1} &middot; Production: ${escapeHtml(item.production_time || "Confirmed in quote")} &middot;
          ${item.blank === "separate" ? "Blank item separate" : "Item included"} &middot;
          Design fee: from ${fmtNgn(item.design_fee?.from_ngn || 5000)} if artwork needed
        </p>
      </div>

      ${(item.variants || []).length ? `
        <div>
          <span class="bd-field-label" style="color:var(--muted);">Select variant</span>
          <div class="bd-variant-grid">
            ${item.variants.map((v, i) => `
              <button type="button" class="bd-variant-opt${i === state.detail.variantIdx ? " is-active" : ""}" data-var-idx="${i}">
                <span><strong>${escapeHtml(v.label)}</strong><br><small style="color:var(--muted);">${escapeHtml(v.price_unit || "")}</small></span>
                <span class="mono-sm">${item.quote_only ? "Quote only" : fmtNgn(v.price_ngn)}</span>
              </button>`).join("")}
          </div>
        </div>` : ""}

      <div>
        <span class="bd-field-label" style="color:var(--muted);">Quantity (minimum ${item.moq || 1})</span>
        <div class="bd-stepper">
          <button type="button" id="bdDetailMinus" aria-label="Decrease quantity">&minus;</button>
          <input type="number" id="bdDetailQty" value="${state.detail.qty}" min="${item.moq || 1}" aria-label="Quantity">
          <button type="button" id="bdDetailPlus" aria-label="Increase quantity">+</button>
        </div>
      </div>

      <div>
        <span class="bd-field-label" style="color:var(--muted);">Artwork or custom text (all optional)</span>
        <div class="bd-artwork-toggle" style="margin-bottom:10px;">
          <button type="button" class="bd-artwork-btn is-active" data-art-mode="own">I have my own design / logo</button>
          <button type="button" class="bd-artwork-btn" data-art-mode="text">Add text / details (optional)</button>
        </div>
        <div class="bd-designer-grid" id="bdOptionalFields">
          <div>
            <label class="bd-field-label" style="color:var(--muted);" for="dfOccasion">Occasion (optional)</label>
            <input class="bd-input" id="dfOccasion" placeholder="Wedding, birthday, church, corporate...">
          </div>
          <div>
            <label class="bd-field-label" style="color:var(--muted);" for="dfNames">Names / text to print (optional)</label>
            <input class="bd-input" id="dfNames" placeholder="Skip if sending your own design">
          </div>
          <div>
            <label class="bd-field-label" style="color:var(--muted);" for="dfColours">Preferred colours (optional)</label>
            <input class="bd-input" id="dfColours" placeholder="e.g. Emerald & gold">
          </div>
          <div>
            <label class="bd-field-label" style="color:var(--muted);" for="dfDeadline">Needed date (optional)</label>
            <input class="bd-input" type="date" id="dfDeadline">
          </div>
          <div style="grid-column: 1 / -1;">
            <label class="bd-field-label" style="color:var(--muted);" for="dfNotes">Extra notes (optional)</label>
            <textarea class="bd-textarea" id="dfNotes" placeholder="Sizes, finish, or note that you will attach artwork in WhatsApp/email."></textarea>
          </div>
        </div>
      </div>

      ${item.care ? `<p class="mono-sm" style="color:var(--muted); margin:0;"><strong>Care:</strong> ${escapeHtml(item.care)}</p>` : ""}
      ${item.artwork_proof?.proof ? `<p class="mono-sm" style="color:var(--muted); margin:0;"><strong>Proof:</strong> ${escapeHtml(item.artwork_proof.proof)}</p>` : ""}

      ${upsells.length ? `
        <div>
          <span class="bd-field-label" style="color:var(--muted);">Matching set ideas</span>
          <div class="bd-upsell-row">
            ${upsells.map((u) => {
              const ui = getItemImages(u.slug)[0];
              return `<button type="button" class="bd-upsell-card" data-upsell="${escapeHtml(u.slug)}">
                <img src="${escapeHtml(ui.src)}" alt="${escapeHtml(ui.alt)}" loading="lazy">
                <strong style="font-size:0.84rem; display:block;">${escapeHtml(u.name)}</strong>
                <span class="mono-sm" style="color:var(--accent);">${u.quote_only ? "Quote only" : `From ${fmtNgn(u.starting_price_ngn)}`}</span>
              </button>`;
            }).join("")}
          </div>
        </div>` : ""}
    `;

    $("bdDetailPrev")?.addEventListener("click", (e) => {
      e.stopPropagation();
      state.detail.prevDesignIdx = state.detail.designIdx;
      state.detail.designIdx = (state.detail.designIdx - 1 + imgs.length) % imgs.length;
      renderDetailSheet();
    });
    $("bdDetailNext")?.addEventListener("click", (e) => {
      e.stopPropagation();
      state.detail.prevDesignIdx = state.detail.designIdx;
      state.detail.designIdx = (state.detail.designIdx + 1) % imgs.length;
      renderDetailSheet();
    });
    let detailSwipeX = 0;
    const galleryWrap = $("bdDetailMainImgWrap");
    galleryWrap?.addEventListener("touchstart", (e) => {
      detailSwipeX = e.changedTouches[0].clientX;
    }, { passive: true });
    galleryWrap?.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - detailSwipeX;
      if (Math.abs(dx) > 40) {
        e.stopPropagation();
        state.detail.prevDesignIdx = state.detail.designIdx;
        state.detail.designIdx = dx < 0
          ? (state.detail.designIdx + 1) % imgs.length
          : (state.detail.designIdx - 1 + imgs.length) % imgs.length;
        renderDetailSheet();
      }
    }, { passive: true });
    galleryWrap?.addEventListener("click", (e) => {
      if (e.target.closest(".bd-gallery-nav")) return;
      openLightbox(item.slug, state.detail.designIdx, e.currentTarget);
    });
    body.querySelectorAll("[data-art-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        body.querySelectorAll("[data-art-mode]").forEach((b) => b.classList.toggle("is-active", b === btn));
        const optWrap = $("bdOptionalFields");
        if (optWrap) optWrap.style.display = btn.dataset.artMode === "own" ? "none" : "grid";
      });
    });
    if ($("bdOptionalFields")) $("bdOptionalFields").style.display = "none";
    $("bdCompareToggle")?.addEventListener("click", () => {
      state.detail.compare = !state.detail.compare;
      renderDetailSheet();
    });

    body.querySelectorAll("[data-thumb-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.detail.prevDesignIdx = state.detail.designIdx;
        state.detail.designIdx = Number(btn.dataset.thumbIdx);
        renderDetailSheet();
      });
    });

    body.querySelectorAll("[data-var-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.detail.variantIdx = Number(btn.dataset.varIdx);
        renderDetailSheet();
      });
    });

    body.querySelectorAll("[data-upsell]").forEach((btn) => {
      btn.addEventListener("click", () => openDetail(btn.dataset.upsell, state.detail.opener));
    });

    $("bdDetailMinus")?.addEventListener("click", () => {
      state.detail.qty = Math.max(item.moq || 1, state.detail.qty - 1);
      renderDetailSheet();
    });
    $("bdDetailPlus")?.addEventListener("click", () => {
      state.detail.qty += 1;
      renderDetailSheet();
    });
    $("bdDetailQty")?.addEventListener("change", (e) => {
      state.detail.qty = Math.max(item.moq || 1, Number.parseInt(e.target.value, 10) || item.moq || 1);
      renderDetailSheet();
    });
  }

  const foot = $("bdDetailFoot");
  if (foot) {
    foot.innerHTML = `
      <div>
        <span class="mono-sm" style="color:var(--muted); display:block;">${item.quote_only ? "Estimate" : "Item subtotal"}</span>
        <strong class="bd-price-flip is-flipping" style="font-size:1.35rem; color:var(--ink);">${item.quote_only ? "Quote only" : fmtNgn(total)}</strong>
      </div>
      <button type="button" class="bd-btn bd-btn-primary" id="bdDetailAddBtn">Add to cart</button>
    `;
    $("bdDetailAddBtn")?.addEventListener("click", () => {
      addToCart(item, state.detail.designIdx, state.detail.variantIdx, state.detail.qty, {
        occasion: $("dfOccasion")?.value.trim() || "",
        text: $("dfNames")?.value.trim() || "",
        colours: $("dfColours")?.value.trim() || "",
        deadline: $("dfDeadline")?.value || "",
        notes: $("dfNotes")?.value.trim() || "",
      });
      closeAllSheets();
      showToast(`${item.name} added to cart.`, "View cart", openCart);
    });
  }
}

function openLightbox(slug, idx = 0, opener = null) {
  const lb = $("bdLightbox");
  if (!lb) return;
  state.lightbox = { slug, idx, zoomed: false, opener, touchStartX: 0 };
  renderLightbox();
  lb.classList.add("is-open");
  $("bdLbClose")?.focus();
}

function closeLightbox() {
  $("bdLightbox")?.classList.remove("is-open");
  state.lightbox.opener?.focus?.();
}

function renderLightbox() {
  const item = state.itemMap.get(state.lightbox.slug);
  if (!item) return;
  const imgs = getItemImages(item.slug);
  const im = imgs[state.lightbox.idx] || imgs[0];
  const imgEl = $("bdLbImg");
  if (imgEl) {
    imgEl.src = im.src;
    imgEl.alt = im.alt;
    imgEl.classList.toggle("is-zoomed", state.lightbox.zoomed);
    imgEl.classList.remove("is-burst");
    void imgEl.offsetWidth;
    imgEl.classList.add("is-burst");
  }
  if ($("bdLbTitle")) $("bdLbTitle").textContent = `${item.name} — Sample design ${state.lightbox.idx + 1} of ${imgs.length}`;
  if ($("bdLbCaption")) $("bdLbCaption").textContent = `${priceLabel(item)} · MOQ ${item.moq || 1}`;
}

/* --------------------------------------------------------------------------
   CART & IDENTICAL WHATSAPP / EMAIL / COPY SUMMARY
   -------------------------------------------------------------------------- */
function addToCart(item, designIdx = 0, variantIdx = 0, qty = 1, fields = {}) {
  const variant = item.variants?.[variantIdx] || item.variants?.[0] || { label: "Standard", price_ngn: item.starting_price_ngn };
  const line = {
    id: `${item.slug}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    slug: item.slug,
    name: item.name,
    designOption: designIdx + 1,
    variantLabel: variant.label || "Standard",
    unitNgn: item.quote_only ? 0 : Number(variant.price_ngn ?? item.starting_price_ngn) || 0,
    quoteOnly: Boolean(item.quote_only),
    blankSeparate: item.blank === "separate",
    qty: Math.max(item.moq || 1, Number(qty) || 1),
    fields,
  };
  state.cart.push(line);
  saveCart();
}

function buildOrderSummary() {
  const name = $("bdCustName")?.value.trim() || "[Your name]";
  const phone = $("bdCustPhone")?.value.trim() || "[Your phone]";
  const email = $("bdCustEmail")?.value.trim() || "";
  const area = $("bdCustArea")?.value.trim() || "[Delivery area]";
  const date = $("bdCustDate")?.value || "[Needed date]";
  const notes = $("bdCustNotes")?.value.trim() || "";

  let subtotal = 0;
  const lines = state.cart.map((l, i) => {
    const lineTotal = l.quoteOnly ? 0 : l.unitNgn * l.qty;
    subtotal += lineTotal;
    const parts = [
      `${i + 1}. ${l.name} — Sample design #${l.designOption}`,
      `   Variant: ${l.variantLabel} | Qty: ${l.qty} | ${l.quoteOnly ? "Quote only" : `Est. ${fmtNgn(lineTotal)} (${fmtNgn(l.unitNgn)} each)`}${l.blankSeparate ? " [blank separate]" : ""}`,
    ];
    if (l.fields?.occasion) parts.push(`   Occasion: ${l.fields.occasion}`);
    if (l.fields?.text) parts.push(`   Text: ${l.fields.text}`);
    if (l.fields?.colours) parts.push(`   Colours: ${l.fields.colours}`);
    if (l.fields?.deadline) parts.push(`   Item date: ${l.fields.deadline}`);
    if (l.fields?.notes) parts.push(`   Notes: ${l.fields.notes}`);
    return parts.join("\n");
  });

  return [
    `Hello ${CONTACTS.ownerName},`,
    `I would like a quote for this Branding & Design order:`,
    ``,
    lines.length ? lines.join("\n") : "(No items selected yet)",
    ``,
    `Estimate subtotal: ${fmtNgn(subtotal)} (starting prices only)`,
    `Design fee: To confirm in quote (from ₦5,000 if artwork needed; logo from ₦15,000)`,
    `Delivery: To confirm in quote (actual cost + ₦500 handling)`,
    `Deposit / final total: Confirmed in written quote before payment`,
    ``,
    `Customer: ${name}`,
    `Phone: ${phone}`,
    email ? `Email: ${email}` : null,
    `Delivery area: ${area}`,
    `Needed date: ${date}`,
    notes ? `Order notes: ${notes}` : null,
    ``,
    `I will attach my photo/logo files in this chat or email.`,
  ].filter((x) => x !== null).join("\n");
}

function openCart() {
  $("bdDetailSheet")?.classList.remove("is-open");
  $("bdScrim")?.classList.add("is-open");
  $("bdCartSheet")?.classList.add("is-open");
  $("bdMobileBar")?.classList.add("is-hidden");
  document.body.style.overflow = "hidden";
  renderCart();
  $("bdCartClose")?.focus();
}

function renderCart() {
  const listEl = $("bdCartLines");
  const subtotalEl = $("bdCartSubtotal");
  if (!listEl) return;

  if (state.cart.length === 0) {
    listEl.innerHTML = `<p style="color:var(--muted); margin:0;">Your cart is empty. Browse items or configure a T-shirt to build your order summary.</p>`;
  } else {
    listEl.innerHTML = state.cart.map((l) => `
      <div class="bd-cart-line" data-line-id="${escapeHtml(l.id)}">
        <div style="display:flex; justify-content:space-between; gap:10px; align-items:flex-start;">
          <div>
            <strong style="display:block;">${escapeHtml(l.name)}</strong>
            <span class="mono-sm" style="color:var(--muted);">Design #${l.designOption} &middot; ${escapeHtml(l.variantLabel)}${l.blankSeparate ? " &middot; Blank separate" : ""}</span>
          </div>
          <span class="mono-sm" style="color:var(--accent); white-space:nowrap;">${l.quoteOnly ? "Quote only" : fmtNgn(l.unitNgn * l.qty)}</span>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div class="bd-stepper">
            <button type="button" data-qty-delta="-1" aria-label="Decrease quantity">&minus;</button>
            <input type="number" value="${l.qty}" min="1" aria-label="Item quantity">
            <button type="button" data-qty-delta="1" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="bd-btn-ghost" style="color:var(--bd-danger);" data-remove-line>Remove</button>
        </div>
      </div>
    `).join("");

    listEl.querySelectorAll(".bd-cart-line").forEach((row) => {
      const id = row.dataset.lineId;
      const line = state.cart.find((x) => x.id === id);
      if (!line) return;
      row.querySelectorAll("[data-qty-delta]").forEach((b) => {
        b.addEventListener("click", () => {
          line.qty = Math.max(1, line.qty + Number(b.dataset.qtyDelta));
          saveCart();
          renderCart();
        });
      });
      row.querySelector("[data-remove-line]")?.addEventListener("click", () => {
        const idx = state.cart.indexOf(line);
        state.cart.splice(idx, 1);
        state.lastRemoved = { line, idx };
        saveCart();
        renderCart();
        showToast(`Removed ${line.name}.`, "Undo", () => {
          if (state.lastRemoved) {
            state.cart.splice(state.lastRemoved.idx, 0, state.lastRemoved.line);
            state.lastRemoved = null;
            saveCart();
            renderCart();
          }
        }, 5200);
      });
    });
  }

  const subtotal = state.cart.reduce((s, l) => s + (l.quoteOnly ? 0 : l.unitNgn * l.qty), 0);
  if (subtotalEl) subtotalEl.textContent = fmtNgn(subtotal);

  updateSummaryAndLinks();
}

function updateSummaryAndLinks() {
  const summary = buildOrderSummary();
  const pre = $("bdSummaryPre");
  if (pre) pre.textContent = summary;

  const encoded = encodeURIComponent(summary);
  const waBtn = $("bdSendWhatsApp");
  const emBtn = $("bdSendEmail");
  if (waBtn) waBtn.href = `https://wa.me/${CONTACTS.whatsappDigits}?text=${encoded}`;
  if (emBtn) emBtn.href = `mailto:${CONTACTS.email}?subject=${encodeURIComponent("Branding and Design order")}&body=${encoded}`;

  document.querySelectorAll("[data-channel]").forEach((card) => {
    card.classList.toggle("is-active", card.dataset.channel === state.channel);
  });
}

/* --------------------------------------------------------------------------
   BOOT
   -------------------------------------------------------------------------- */
async function init() {
  applyMotionFlags();

  try {
    const [catRes, altRes] = await Promise.all([
      fetch("data/catalogue.json"),
      fetch("data/image-alt.json"),
    ]);
    state.catalogue = await catRes.json();
    const altObj = await altRes.json();
    state.items = state.catalogue.items || [];
    state.itemMap = new Map(state.items.map((it) => [it.slug, it]));
    state.altMap = new Map(Object.entries(altObj));
  } catch (err) {
    console.error("Failed to load catalogue data:", err);
    return;
  }

  updateCartBadges();
  initHeroAndParallax();
  renderMarquee();
  renderBundleTabs();
  renderBundlePanel(false);
  renderFeaturedShirt();
  renderCategoryChips();
  applyFilters();
  initConfigurator();

  // Motion & Low data toggles
  $("bdPauseMotionBtn")?.addEventListener("click", () => {
    state.motionOn = !state.motionOn;
    applyMotionFlags();
  });
  $("bdLowDataBtn")?.addEventListener("click", () => {
    state.lowData = !state.lowData;
    applyMotionFlags();
  });
  $("bdMarqueePauseBtn")?.addEventListener("click", (e) => {
    const band = $("bdMarqueeBand");
    const paused = band?.classList.toggle("is-paused");
    e.currentTarget.setAttribute("aria-pressed", paused ? "true" : "false");
    e.currentTarget.textContent = paused ? "Resume strip" : "Pause strip";
  });

  // Search (160ms debounce) & filters
  let searchTimer;
  $("bdSearchInput")?.addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.search = e.target.value;
      applyFilters();
    }, 160);
  });
  $("bdOccasionSelect")?.addEventListener("change", (e) => {
    state.occasion = e.target.value;
    applyFilters();
  });
  $("bdSortSelect")?.addEventListener("change", (e) => {
    state.sort = e.target.value;
    applyFilters();
  });
  $("bdClearFiltersBtn")?.addEventListener("click", () => {
    state.search = "";
    state.category = "All";
    state.occasion = "all";
    state.sort = "featured";
    if ($("bdSearchInput")) $("bdSearchInput").value = "";
    if ($("bdOccasionSelect")) $("bdOccasionSelect").value = "all";
    if ($("bdSortSelect")) $("bdSortSelect").value = "featured";
    renderCategoryChips();
    applyFilters();
  });
  $("bdShowMoreBtn")?.addEventListener("click", () => {
    state.showAll = true;
    renderGrid();
  });

  // Before / After clip-path slider
  $("bdCompareRange")?.addEventListener("input", (e) => {
    $("bdCompareStage")?.style.setProperty("--bd-split", `${e.target.value}%`);
  });

  // Sheet & Lightbox triggers
  $("bdHeaderCartBtn")?.addEventListener("click", openCart);
  $("bdMobileCartBtn")?.addEventListener("click", openCart);
  $("bdHeroOrderBtn")?.addEventListener("click", openCart);
  $("bdMobileOrderBtn")?.addEventListener("click", openCart);
  $("bdDetailClose")?.addEventListener("click", closeAllSheets);
  $("bdCartClose")?.addEventListener("click", closeAllSheets);
  $("bdScrim")?.addEventListener("click", closeAllSheets);

  document.querySelectorAll("[data-channel]").forEach((card) => {
    card.addEventListener("click", () => {
      state.channel = card.dataset.channel;
      updateSummaryAndLinks();
    });
  });

  ["bdCustName", "bdCustPhone", "bdCustEmail", "bdCustArea", "bdCustDate", "bdCustNotes"].forEach((id) => {
    $(id)?.addEventListener("input", updateSummaryAndLinks);
  });

  $("bdCopyOrderBtn")?.addEventListener("click", async () => {
    const text = buildOrderSummary();
    try {
      await navigator.clipboard.writeText(text);
      showToast("Order summary copied.");
    } catch {
      showToast("Select and copy the summary box above.");
    }
  });

  $("bdSharePageBtn")?.addEventListener("click", async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Branding & Design — Ajagbe Emmanuel", url });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("Page link copied.");
    } catch {
      showToast(url);
    }
  });

  // Lightbox controls
  $("bdLbClose")?.addEventListener("click", closeLightbox);
  $("bdLbZoom")?.addEventListener("click", () => {
    state.lightbox.zoomed = !state.lightbox.zoomed;
    renderLightbox();
  });
  $("bdLbPrev")?.addEventListener("click", () => {
    const imgs = getItemImages(state.lightbox.slug);
    state.lightbox.idx = (state.lightbox.idx - 1 + imgs.length) % imgs.length;
    state.lightbox.zoomed = false;
    renderLightbox();
  });
  $("bdLbNext")?.addEventListener("click", () => {
    const imgs = getItemImages(state.lightbox.slug);
    state.lightbox.idx = (state.lightbox.idx + 1) % imgs.length;
    state.lightbox.zoomed = false;
    renderLightbox();
  });
  $("bdLightbox")?.addEventListener("click", (e) => {
    if (e.target.id === "bdLightbox" || e.target.id === "bdLbStage") closeLightbox();
  });
  $("bdLbStage")?.addEventListener("touchstart", (e) => {
    state.lightbox.touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  $("bdLbStage")?.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - state.lightbox.touchStartX;
    if (Math.abs(dx) > 48) {
      const imgs = getItemImages(state.lightbox.slug);
      state.lightbox.idx = dx < 0 ? (state.lightbox.idx + 1) % imgs.length : (state.lightbox.idx - 1 + imgs.length) % imgs.length;
      state.lightbox.zoomed = false;
      renderLightbox();
    }
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if ($("bdLightbox")?.classList.contains("is-open")) closeLightbox();
      else if (isAnySheetOpen()) closeAllSheets();
    } else if ($("bdLightbox")?.classList.contains("is-open")) {
      if (e.key === "ArrowRight") $("bdLbNext")?.click();
      if (e.key === "ArrowLeft") $("bdLbPrev")?.click();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
