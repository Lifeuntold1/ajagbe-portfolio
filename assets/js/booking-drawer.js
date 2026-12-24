// Portfolio Signature Motion Engine + Zero-Typing Guided Service Booking Drawer
// ES2026 Module. CSP-clean. Zero inline handlers.

const BOOKING_CONTACTS = Object.freeze({
  whatsappDigits: "2347036316514",
  whatsappDisplay: "+234 703 631 6514",
  email: "emmanuelajagbe6@gmail.com",
  brandingUrl: "services/branding-and-design/",
});

const SERVICES_CATALOG = [
  {
    id: "web-apps",
    title: "Web Apps & Marketplaces",
    desc: "Custom Laravel, React & MySQL platforms, dashboards, portals.",
    timeline: "3 to 6 weeks",
    packages: [
      { label: "Multi-Vendor Marketplace", desc: "Vendor dashboards, orders, Paystack checkout" },
      { label: "Client Portal / Dashboard", desc: "Role-based logins, data views, reporting" },
      { label: "Booking or Service Platform", desc: "Scheduling, slots, confirmations" },
      { label: "Custom SaaS / API Build", desc: "Backend architecture, REST APIs, auth" },
    ],
    addons: ["Paystack integration", "Admin dashboard", "REST API", "Database design", "Page copy included", "Post-launch care"],
  },
  {
    id: "wordpress",
    title: "WordPress & Online Stores",
    desc: "Lightweight custom themes & WooCommerce without bloat.",
    timeline: "2 to 4 weeks",
    packages: [
      { label: "Business / Portfolio Website", desc: "Custom fast theme, clean editable blocks" },
      { label: "WooCommerce Online Store", desc: "Products, cart, Nigerian payment gateways" },
      { label: "Website Redesign", desc: "Modern layout, mobile fixes, clearer copy" },
      { label: "Speed & Bug Fix", desc: "Clean up slow plugins, fix mobile issues" },
    ],
    addons: ["Paystack / Flutterwave", "SEO metadata & sitemap", "Product upload setup", "WhatsApp order button", "Copywriting", "Training walkthrough"],
  },
  {
    id: "copy-seo",
    title: "Conversion Copy & Technical SEO",
    desc: "Direct page copy, offer structure, and clean search indexing.",
    timeline: "1 to 2 weeks",
    packages: [
      { label: "Full Website Copy Deck", desc: "Home, Services, About & Contact pages" },
      { label: "High-Focus Landing Page", desc: "Single offer rewritten to convert" },
      { label: "Technical SEO Audit & Fix", desc: "Canonicals, JSON-LD schema, metadata" },
      { label: "Ongoing Content / Articles", desc: "Structured search-friendly guides" },
    ],
    addons: ["Competitor headline audit", "JSON-LD schema", "Meta tags & OG preview", "FAQ writing", "Layout wireframe", "Search Console setup"],
  },
  {
    id: "care-automation",
    title: "Care Plans & Business Automation",
    desc: "Updates, backups, security, webhooks & WhatsApp alerts.",
    timeline: "Monthly or 1 to 2 weeks",
    packages: [
      { label: "Monthly Website Care Plan", desc: "Backups, security patches, uptime checks" },
      { label: "Payment & Webhook Automation", desc: "Instant receipts, order status triggers" },
      { label: "Form-to-WhatsApp Alerts", desc: "Route leads directly into WhatsApp/email" },
      { label: "One-Time Audit & Cleanup", desc: "Fix broken forms, links, and speed" },
    ],
    addons: ["Automated daily backups", "Monthly speed report", "Malware/security hardening", "CRM / Sheet sync", "Emergency support"],
  },
  {
    id: "branding-design",
    title: "Branding & Design (Print & Souvenirs)",
    desc: "45 printable event/brand items, T-shirt DTF & proof approval.",
    timeline: "T-shirt DTF: 2 to 3 days",
    packages: [
      { label: "Wedding / Birthday Souvenirs", desc: "Bags, jotters, fans, cards, frames" },
      { label: "Custom T-Shirt / Hoodie DTF", desc: "Print-only from ₦1,000 (blank separate)" },
      { label: "Church / School / Memorial Pack", desc: "Programmes, banners, shirts, badges" },
      { label: "Corporate Brand Pack", desc: "Roll-up banners, mugs, caps, stationery" },
    ],
    addons: ["Open full 45-item catalogue", "Need graphic design (from ₦5,000)", "Need logo design (from ₦15,000)", "Bulk 100+ units"],
  },
];

const TIMELINES = ["ASAP (Rush)", "1 to 2 weeks", "3 to 6 weeks", "Flexible / Planning"];
const BUDGETS = ["Starter scope", "Mid-range build", "Full platform", "Recommend after scope review"];

const bookingState = {
  step: 1,
  serviceId: "web-apps",
  pkg: "",
  addons: new Set(),
  timeline: TIMELINES[1],
  budget: BUDGETS[3],
  copied: false,
  opener: null,
};

function getService(id = bookingState.serviceId) {
  return SERVICES_CATALOG.find((s) => s.id === id) || SERVICES_CATALOG[0];
}

function buildBriefText() {
  const svc = getService();
  const addons = [...bookingState.addons];
  return [
    "Hello Ajagbe Emmanuel,",
    "I would like to book / request a quote for:",
    "",
    `Service: ${svc.title}`,
    `Package: ${bookingState.pkg || svc.packages[0].label}`,
    addons.length ? `Selected Options: ${addons.join(", ")}` : "Selected Options: Standard scope",
    `Timeline: ${bookingState.timeline}`,
    `Budget Preference: ${bookingState.budget}`,
    "",
    "Please share next steps and available scope review times.",
  ].join("\n");
}

function injectDrawerDOM() {
  if (document.getElementById("mpBookingDrawer")) return;

  const scrim = document.createElement("div");
  scrim.className = "mp-scrim";
  scrim.id = "mpBookingScrim";

  const drawer = document.createElement("aside");
  drawer.className = "mp-drawer";
  drawer.id = "mpBookingDrawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-labelledby", "mpDrawerTitle");
  drawer.innerHTML = `
    <div class="mp-drawer-head">
      <div>
        <span class="mono-sm" id="mpStepCounter" style="color:var(--accent); display:block;">Step 1 of 4</span>
        <h2 id="mpDrawerTitle">Book a service</h2>
      </div>
      <button type="button" class="mp-drawer-close" id="mpDrawerClose" aria-label="Close booking drawer">&times;</button>
    </div>
    <div class="mp-progress-track" aria-hidden="true">
      <div class="mp-progress-fill" id="mpProgressFill"></div>
    </div>
    <div class="mp-drawer-body" id="mpDrawerBody"></div>
    <div class="mp-drawer-foot" id="mpDrawerFoot"></div>
  `;

  document.body.append(scrim, drawer);

  // Add subtle desktop floating "Book a Service" pill (except on branding page which has Cart)
  if (!window.location.pathname.includes("branding-and-design")) {
    const floatBtn = document.createElement("button");
    floatBtn.type = "button";
    floatBtn.className = "mp-floating-book";
    floatBtn.textContent = "Book a service";
    floatBtn.addEventListener("click", () => openBooking("web-apps", floatBtn));
    document.body.appendChild(floatBtn);
  }

  scrim.addEventListener("click", closeBooking);
  drawer.querySelector("#mpDrawerClose")?.addEventListener("click", closeBooking);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) closeBooking();
  });
}

function openBooking(serviceId = "web-apps", opener = null) {
  injectDrawerDOM();
  bookingState.opener = opener;
  if (SERVICES_CATALOG.some((s) => s.id === serviceId)) {
    bookingState.serviceId = serviceId;
    const svc = getService(serviceId);
    bookingState.pkg = svc.packages[0].label;
    bookingState.addons.clear();
    bookingState.step = opener?.dataset?.skipToStep ? Number(opener.dataset.skipToStep) : 2;
  } else {
    bookingState.step = 1;
  }
  bookingState.copied = false;
  renderBookingStep();
  document.getElementById("mpBookingScrim")?.classList.add("is-open");
  document.getElementById("mpBookingDrawer")?.classList.add("is-open");
  document.body.style.overflow = "hidden";
  document.getElementById("mpDrawerClose")?.focus();
}

function closeBooking() {
  document.getElementById("mpBookingScrim")?.classList.remove("is-open");
  document.getElementById("mpBookingDrawer")?.classList.remove("is-open");
  document.body.style.overflow = "";
  bookingState.opener?.focus?.();
}

function renderBookingStep() {
  const counter = document.getElementById("mpStepCounter");
  const fill = document.getElementById("mpProgressFill");
  const body = document.getElementById("mpDrawerBody");
  const foot = document.getElementById("mpDrawerFoot");
  if (!body || !foot) return;

  const svc = getService();
  if (counter) counter.textContent = `Step ${bookingState.step} of 4`;
  if (fill) fill.style.width = `${bookingState.step * 25}%`;

  if (bookingState.step === 1) {
    body.innerHTML = `
      <div class="mp-step-panel">
        <h3 class="mp-step-title">Which service do you need?</h3>
        <p class="mp-step-sub">Tap one option below. Zero typing required.</p>
        <div class="mp-choice-grid">
          ${SERVICES_CATALOG.map((s) => `
            <button type="button" class="mp-choice-card${s.id === bookingState.serviceId ? " is-selected" : ""}" data-pick-service="${s.id}">
              <strong>${s.title}</strong>
              <span>${s.desc}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;
    body.querySelectorAll("[data-pick-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        bookingState.serviceId = btn.dataset.pickService;
        const nextSvc = getService();
        bookingState.pkg = nextSvc.packages[0].label;
        bookingState.addons.clear();
        bookingState.step = 2;
        renderBookingStep();
      });
    });
  } else if (bookingState.step === 2) {
    body.innerHTML = `
      <div class="mp-step-panel">
        <h3 class="mp-step-title">${svc.title}</h3>
        <p class="mp-step-sub">Choose the closest package. Typical timeline: ${svc.timeline}.</p>
        <div class="mp-choice-grid">
          ${svc.packages.map((p) => `
            <button type="button" class="mp-choice-card${p.label === bookingState.pkg ? " is-selected" : ""}" data-pick-pkg="${p.label}">
              <strong>${p.label}</strong>
              <span>${p.desc}</span>
            </button>
          `).join("")}
        </div>
        ${svc.id === "branding-design" ? `
          <div style="margin-top:14px;">
            <a href="${BOOKING_CONTACTS.brandingUrl}" class="mp-book-link">Or open the full 45-item Branding &amp; Design catalogue</a>
          </div>
        ` : ""}
      </div>
    `;
    body.querySelectorAll("[data-pick-pkg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        bookingState.pkg = btn.dataset.pickPkg;
        bookingState.step = 3;
        renderBookingStep();
      });
    });
  } else if (bookingState.step === 3) {
    body.innerHTML = `
      <div class="mp-step-panel">
        <h3 class="mp-step-title">Add-ons, timeline &amp; budget</h3>
        <p class="mp-step-sub">Tap everything that applies — no typing needed.</p>

        <div style="margin-bottom:18px;">
          <span class="mono-sm" style="color:var(--accent); display:block; margin-bottom:8px;">What should be included?</span>
          <div class="mp-chip-group">
            ${svc.addons.map((a) => `
              <button type="button" class="mp-opt-chip${bookingState.addons.has(a) ? " is-selected" : ""}" data-toggle-addon="${a}">${a}</button>
            `).join("")}
          </div>
        </div>

        <div style="margin-bottom:18px;">
          <span class="mono-sm" style="color:var(--accent); display:block; margin-bottom:8px;">Target timeline</span>
          <div class="mp-chip-group">
            ${TIMELINES.map((t) => `
              <button type="button" class="mp-opt-chip${bookingState.timeline === t ? " is-selected" : ""}" data-pick-timeline="${t}">${t}</button>
            `).join("")}
          </div>
        </div>

        <div>
          <span class="mono-sm" style="color:var(--accent); display:block; margin-bottom:8px;">Budget tier</span>
          <div class="mp-chip-group">
            ${BUDGETS.map((b) => `
              <button type="button" class="mp-opt-chip${bookingState.budget === b ? " is-selected" : ""}" data-pick-budget="${b}">${b}</button>
            `).join("")}
          </div>
        </div>
      </div>
    `;
    body.querySelectorAll("[data-toggle-addon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.toggleAddon;
        if (bookingState.addons.has(val)) bookingState.addons.delete(val);
        else bookingState.addons.add(val);
        btn.classList.toggle("is-selected", bookingState.addons.has(val));
      });
    });
    body.querySelectorAll("[data-pick-timeline]").forEach((btn) => {
      btn.addEventListener("click", () => {
        bookingState.timeline = btn.dataset.pickTimeline;
        body.querySelectorAll("[data-pick-timeline]").forEach((x) => x.classList.toggle("is-selected", x === btn));
      });
    });
    body.querySelectorAll("[data-pick-budget]").forEach((btn) => {
      btn.addEventListener("click", () => {
        bookingState.budget = btn.dataset.pickBudget;
        body.querySelectorAll("[data-pick-budget]").forEach((x) => x.classList.toggle("is-selected", x === btn));
      });
    });
  } else {
    const brief = buildBriefText();
    const enc = encodeURIComponent(brief);
    const waHref = `https://wa.me/${BOOKING_CONTACTS.whatsappDigits}?text=${enc}`;
    const mailHref = `mailto:${BOOKING_CONTACTS.email}?subject=${encodeURIComponent(`Service Booking: ${svc.title}`)}&body=${enc}`;
    body.innerHTML = `
      <div class="mp-step-panel">
        <h3 class="mp-step-title">Ready to send</h3>
        <p class="mp-step-sub">Choose WhatsApp or Email below. Both carry the exact same structured brief.</p>
        <pre class="mp-brief-pre">${brief.replace(/</g, "&lt;")}</pre>
        <div class="mp-send-row" style="margin-top:16px;">
          <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="justify-content:center; text-align:center;">Send on WhatsApp</a>
          <a href="${mailHref}" class="btn btn-secondary" style="justify-content:center; text-align:center;">Send by Email</a>
          <button type="button" id="mpCopyBriefBtn" class="btn btn-secondary" style="justify-content:center;">${bookingState.copied ? "Copied!" : "Copy Brief"}</button>
        </div>
      </div>
    `;
    document.getElementById("mpCopyBriefBtn")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(brief);
        bookingState.copied = true;
        const btn = document.getElementById("mpCopyBriefBtn");
        if (btn) btn.textContent = "Copied!";
      } catch {
        // Manual copy fallback
      }
    });
  }

  // Footer nav buttons
  foot.innerHTML = `
    <button type="button" class="btn btn-secondary" id="mpBackBtn" ${bookingState.step === 1 ? "disabled" : ""}>Back</button>
    ${bookingState.step < 4
      ? `<button type="button" class="btn btn-primary" id="mpNextBtn">${bookingState.step === 3 ? "Review & Send" : "Continue"}</button>`
      : `<button type="button" class="btn btn-secondary" id="mpRestartBtn">Start Over</button>`
    }
  `;

  document.getElementById("mpBackBtn")?.addEventListener("click", () => {
    if (bookingState.step > 1) {
      bookingState.step -= 1;
      renderBookingStep();
    }
  });
  document.getElementById("mpNextBtn")?.addEventListener("click", () => {
    if (bookingState.step < 4) {
      bookingState.step += 1;
      renderBookingStep();
    }
  });
  document.getElementById("mpRestartBtn")?.addEventListener("click", () => {
    bookingState.step = 1;
    renderBookingStep();
  });
}

/* --------------------------------------------------------------------------
   SIGNATURE MOTION ENGINE (Hero Orbit, Scroll Reveals, 3D Tilt, Magnetic CTAs)
   -------------------------------------------------------------------------- */
function initSignatureMotions() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  // Bind all [data-book-service] triggers anywhere on the page
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-book-service]");
    if (!trigger) return;
    e.preventDefault();
    openBooking(trigger.dataset.bookService || "web-apps", trigger);
  });

  if (reduced) return;

  // Add subtle orbit frame around hero portrait stage
  document.querySelectorAll(".hero-portrait-stage").forEach((stage) => {
    if (!stage.querySelector(".mp-hero-orbit")) {
      const orbit = document.createElement("div");
      orbit.className = "mp-hero-orbit";
      orbit.setAttribute("aria-hidden", "true");
      stage.prepend(orbit);
    }
  });

  // Scroll-linked section reveals (skip hero)
  const sections = [...document.querySelectorAll("main > section")].slice(1);
  sections.forEach((sec) => sec.classList.add("mp-reveal"));

  const cards = [...document.querySelectorAll(".bento-card, .offer-card, .works-card, .project-card, .process-stage-card")];
  cards.forEach((card, i) => {
    card.classList.add("mp-card-stagger");
    card.style.setProperty("--mp-i", String(i % 6));
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("mp-inview");
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });

    sections.forEach((s) => io.observe(s));
    cards.forEach((c) => io.observe(c));

    // Fail-safe so nothing can ever stay invisible
    setTimeout(() => {
      sections.forEach((s) => s.classList.add("mp-inview"));
      cards.forEach((c) => c.classList.add("mp-inview"));
    }, 2400);
  } else {
    sections.forEach((s) => s.classList.add("mp-inview"));
    cards.forEach((c) => c.classList.add("mp-inview"));
  }

  // rAF-throttled parallax on hero orbit
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = Math.min(34, (window.scrollY || 0) * 0.06);
      document.querySelectorAll(".mp-hero-orbit").forEach((el) => {
        el.style.setProperty("--mp-parallax-y", `${y.toFixed(1)}px`);
      });
      ticking = false;
    });
  }, { passive: true });

  // Fine-pointer 3D tilt on portrait & cards + magnetic primary CTAs
  if (finePointer) {
    document.querySelectorAll(".bento-card, .offer-card, .project-card, .hero-portrait-stage").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1100px) rotateY(${(px * 6).toFixed(2)}deg) rotateX(${(-py * 6).toFixed(2)}deg) translateY(-3px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });

    document.querySelectorAll(".btn-primary").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = Math.max(-7, Math.min(7, (e.clientX - (r.left + r.width / 2)) * 0.14));
        const dy = Math.max(-7, Math.min(7, (e.clientY - (r.top + r.height / 2)) * 0.14));
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }
}

function boot() {
  injectDrawerDOM();
  initSignatureMotions();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
