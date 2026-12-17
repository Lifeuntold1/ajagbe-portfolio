/**
 * AJAGBE EMMANUEL OLUWATOBI — PORTFOLIO CLIENT & MOTION ENGINE
 * Powered by Motion (motion.dev) + Vanilla JS
 * Zero Forced Reflow · Reduced-Motion Safe · WCAG 2.2 AA Compliant
 */

(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* --------------------------------------------------------------------------
     0. NON-BLOCKING WEB FONT ACTIVATION
     -------------------------------------------------------------------------- */
  function activateAsyncFonts() {
    document.querySelectorAll("link[data-async-font]").forEach((link) => {
      if (link.media !== "all") {
        link.media = "all";
      }
    });
  }

  /* --------------------------------------------------------------------------
     1. THEME TOGGLE (Circular View Transition + zero-smear fallback)
     -------------------------------------------------------------------------- */
  function initTheme() {
    const raw = localStorage.getItem("eo_theme") || localStorage.getItem("theme");
    const savedTheme = raw === "paper" || raw === "light" ? "paper" : "night";
    const root = document.documentElement;

    if (root.getAttribute("data-theme") !== savedTheme) {
      root.setAttribute("data-theme", savedTheme);
    }

    function applyTheme(next) {
      root.setAttribute("data-theme", next);
      localStorage.setItem("eo_theme", next);
      document.querySelectorAll(".theme-toggle-btn").forEach((b) => {
        b.setAttribute("aria-label", `Switch to ${next === "night" ? "light" : "dark"} mode`);
      });
    }

    document.querySelectorAll(".theme-toggle-btn").forEach((btn) => {
      btn.setAttribute("aria-label", `Switch to ${savedTheme === "night" ? "light" : "dark"} mode`);
      btn.addEventListener("click", () => {
        const current = root.getAttribute("data-theme") || "night";
        const next = current === "night" ? "paper" : "night";

        if (!prefersReduced && typeof document.startViewTransition === "function") {
          const rect = btn.getBoundingClientRect();
          const x = rect.left + rect.width / 2;
          const y = rect.top + rect.height / 2;
          const maxR = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
          );
          const transition = document.startViewTransition(() => applyTheme(next));
          transition.ready.then(() => {
            document.documentElement.animate(
              { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`] },
              { duration: 480, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
            );
          });
        } else {
          root.classList.add("theme-switching");
          applyTheme(next);
          requestAnimationFrame(() => {
            requestAnimationFrame(() => root.classList.remove("theme-switching"));
          });
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     2. MOTION.DEV ENGINE (Scroll progress, scroll-lit text, reveals, tilt)
     -------------------------------------------------------------------------- */
  function initMotionEngine() {
    if (prefersReduced || !window.Motion) return;
    const { animate, inView, scroll, stagger } = window.Motion;

    // 2a. Top scroll progress bar
    const progressBar = document.querySelector(".scroll-progress-bar");
    if (progressBar && typeof scroll === "function") {
      scroll(animate(progressBar, { scaleX: [0, 1] }, { ease: "linear" }));
    }

    // 2b. Scroll-Lit Statement (handled natively on DOMContentLoaded for instant readiness)

    // 2c. Scroll-triggered section & card reveals (visible 22px rise + crisp ease-out)
    if (typeof inView === "function") {
      document.querySelectorAll("[data-reveal-group]").forEach((group) => {
        inView(
          group,
          () => {
            const targets = group.querySelectorAll("[data-reveal]:not(.is-hidden)");
            if (!targets.length) return;
            animate(
              targets,
              { opacity: [0.01, 1], y: [22, 0] },
              { duration: 0.48, delay: stagger(0.07), ease: [0.16, 1, 0.3, 1] }
            );
          },
          { amount: 0.1 }
        );
      });

      // 2d. Clip-path curtain reveals on below-the-fold project media
      document.querySelectorAll("[data-media-reveal]").forEach((media) => {
        inView(
          media,
          () => {
            animate(
              media,
              { clipPath: ["inset(14% 0% 0% 0%)", "inset(0% 0% 0% 0%)"], scale: [1.04, 1] },
              { duration: 0.65, ease: [0.16, 1, 0.3, 1] }
            );
          },
          { amount: 0.2 }
        );
      });
    }

    // 2e. Subtle magnetic pull on primary CTAs (desktop pointer only)
    if (finePointer && typeof animate === "function") {
      document.querySelectorAll(".btn-primary[data-magnetic]").forEach((btn) => {
        btn.addEventListener("pointermove", (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = Math.max(-7, Math.min(7, (e.clientX - (rect.left + rect.width / 2)) * 0.16));
          const dy = Math.max(-5, Math.min(5, (e.clientY - (rect.top + rect.height / 2)) * 0.16));
          animate(btn, { x: dx, y: dy }, { duration: 0.18, ease: [0.16, 1, 0.3, 1] });
        });
        btn.addEventListener("pointerleave", () => {
          animate(btn, { x: 0, y: 0 }, { type: "spring", duration: 0.35, bounce: 0 });
        });
      });

      // 2f. Tactile card micro-tilt on desktop pointer hover
      document.querySelectorAll(".bento-card, .offer-card, .stack-tool-card").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          animate(
            card,
            { rotateX: -py * 4, rotateY: px * 4, y: -3 },
            { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
          );
        });
        card.addEventListener("pointerleave", () => {
          animate(card, { rotateX: 0, rotateY: 0, y: 0 }, { type: "spring", duration: 0.38, bounce: 0 });
        });
      });
    }
  }

  /* --------------------------------------------------------------------------
     3. AFRICA / LAGOS LIVE CLOCK
     -------------------------------------------------------------------------- */
  function initLagosClock() {
    const clockEls = document.querySelectorAll(".lagos-clock");
    if (!clockEls.length) return;

    let formatter = null;
    try {
      formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Lagos",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
    } catch (e) {
      formatter = null;
    }

    function update() {
      if (document.hidden) return;
      const now = new Date();
      const timeStr = formatter
        ? formatter.format(now)
        : `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const label = `Jos ${timeStr} WAT`;
      for (let i = 0; i < clockEls.length; i++) {
        if (clockEls[i].textContent !== label) {
          clockEls[i].textContent = label;
        }
      }
    }

    update();
    setInterval(update, 15000);
  }

  /* --------------------------------------------------------------------------
     4. ROLE ROTATOR
     -------------------------------------------------------------------------- */
  function initRoleRotator() {
    if (prefersReduced) return;
    const rotatorCell = document.querySelector(".rotator-cell");
    if (!rotatorCell) return;

    const words = rotatorCell.querySelectorAll(".rotator-word");
    if (words.length <= 1) return;

    let currentIndex = 0;
    setInterval(() => {
      if (document.hidden) return;

      const prevWord = words[currentIndex];
      currentIndex = (currentIndex + 1) % words.length;
      const nextWord = words[currentIndex];

      for (let i = 0; i < words.length; i++) {
        if (words[i] !== prevWord) {
          words[i].classList.remove("is-exiting");
        }
      }

      prevWord.classList.remove("is-active");
      prevWord.classList.add("is-exiting");
      prevWord.setAttribute("aria-hidden", "true");
      nextWord.classList.add("is-active");
      nextWord.setAttribute("aria-hidden", "false");
    }, 2600);
  }

  /* --------------------------------------------------------------------------
     5. INTERACTIVE STACK & TOOLKIT EXPLORER (index.html)
     -------------------------------------------------------------------------- */
  function initStackExplorer() {
    const tabWrap = document.querySelector(".stack-tabs-wrap");
    if (!tabWrap) return;

    const tabs = tabWrap.querySelectorAll(".stack-tab-btn");
    const cards = document.querySelectorAll(".stack-tool-card[data-stack-group]");
    if (!tabs.length || !cards.length) return;

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const group = tab.getAttribute("data-stack-tab");
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });

        const visible = [];
        cards.forEach((card) => {
          const match = card.getAttribute("data-stack-group") === group;
          card.classList.toggle("is-hidden", !match);
          if (match) visible.push(card);
        });

        if (!prefersReduced && window.Motion && visible.length) {
          window.Motion.animate(
            visible,
            { opacity: [0.3, 1], y: [10, 0] },
            { duration: 0.24, delay: window.Motion.stagger(0.04), ease: [0.16, 1, 0.3, 1] }
          );
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     6. INTERACTIVE PROCESS STEPPER (services.html)
     -------------------------------------------------------------------------- */
  function initProcessStepper() {
    const stepper = document.querySelector(".process-stepper");
    if (!stepper) return;

    const btns = stepper.querySelectorAll(".process-step-btn");
    const detailPanel = document.getElementById("process-step-detail");
    const titleEl = document.getElementById("process-detail-title");
    const descEl = document.getElementById("process-detail-desc");
    const outputEl = document.getElementById("process-detail-output");
    const phaseEl = document.getElementById("process-detail-phase");
    const fillEl = document.getElementById("process-progress-fill");
    if (!btns.length || !detailPanel) return;

    btns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        btns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });

        if (phaseEl) phaseEl.textContent = btn.getAttribute("data-step-phase") || "";
        if (titleEl) titleEl.textContent = btn.getAttribute("data-step-title") || "";
        if (descEl) descEl.textContent = btn.getAttribute("data-step-desc") || "";
        if (outputEl) outputEl.textContent = btn.getAttribute("data-step-output") || "";
        if (fillEl) fillEl.style.width = `${((idx + 1) / btns.length) * 100}%`;

        if (!prefersReduced && window.Motion) {
          window.Motion.animate(
            detailPanel,
            { opacity: [0.35, 1], y: [8, 0] },
            { duration: 0.28, ease: [0.16, 1, 0.3, 1] }
          );
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. INTERACTIVE FAQ ACCORDION (contact.html)
     -------------------------------------------------------------------------- */
  function initFaqAccordion() {
    const items = document.querySelectorAll(".faq-accordion-item");
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector(".faq-accordion-trigger");
      const body = item.querySelector(".faq-accordion-body");
      if (!trigger || !body) return;

      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        items.forEach((other) => {
          other.classList.remove("is-open");
          const t = other.querySelector(".faq-accordion-trigger");
          if (t) t.setAttribute("aria-expanded", "false");
        });

        if (!isOpen) {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
          if (!prefersReduced && window.Motion) {
            window.Motion.animate(
              body,
              { opacity: [0, 1], y: [-6, 0] },
              { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
            );
          }
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     8. SELECTED WORKS CAROUSEL (Zero Forced Reflow via ResizeObserver)
     -------------------------------------------------------------------------- */
  function initWorksCarousel() {
    const track = document.querySelector(".works-carousel-track");
    if (!track) return;

    const cards = track.querySelectorAll(".works-card");
    const prevBtn = document.querySelector(".carousel-prev-btn");
    const nextBtn = document.querySelector(".carousel-next-btn");
    const counterDisplay = document.querySelector(".carousel-index-display");
    const totalCount = cards.length;
    if (totalCount === 0) return;

    let cachedStride = 504;
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver((entries) => {
        if (entries[0] && entries[0].contentRect.width > 0) {
          cachedStride = entries[0].contentRect.width + 24;
        }
      });
      ro.observe(cards[0]);
    }

    if (counterDisplay) {
      counterDisplay.textContent = `1 / ${totalCount}`;
    }

    let scrollRaf = 0;
    function updateIndex() {
      scrollRaf = 0;
      const activeIdx = Math.min(Math.round(track.scrollLeft / cachedStride), totalCount - 1);
      if (counterDisplay) {
        const text = `${Math.max(0, activeIdx) + 1} / ${totalCount}`;
        if (counterDisplay.textContent !== text) {
          counterDisplay.textContent = text;
        }
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        track.scrollBy({ left: -cachedStride, behavior: prefersReduced ? "auto" : "smooth" });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        track.scrollBy({ left: cachedStride, behavior: prefersReduced ? "auto" : "smooth" });
      });
    }

    track.addEventListener(
      "scroll",
      () => {
        if (!scrollRaf) {
          scrollRaf = requestAnimationFrame(updateIndex);
        }
      },
      { passive: true }
    );
  }

  /* --------------------------------------------------------------------------
     9. INTERACTIVE PROJECT CATEGORY FILTERS (projects.html)
     -------------------------------------------------------------------------- */
  function initProjectFilters() {
    const filterBar = document.querySelector(".projects-filter-bar");
    if (!filterBar) return;

    const pills = filterBar.querySelectorAll(".filter-pill");
    const cards = document.querySelectorAll(".project-showcase-card[data-category]");
    const liveStatus = document.getElementById("projects-filter-status");
    if (!pills.length || !cards.length) return;

    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const filter = pill.getAttribute("data-filter") || "all";
        pills.forEach((p) => {
          const active = p === pill;
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-pressed", active ? "true" : "false");
        });

        const visibleCards = [];
        cards.forEach((card) => {
          const cat = card.getAttribute("data-category");
          const show = filter === "all" || cat === filter;
          card.classList.toggle("is-hidden", !show);
          if (show) visibleCards.push(card);
        });

        if (liveStatus) {
          liveStatus.textContent = `Showing ${visibleCards.length} projects.`;
        }

        if (!prefersReduced && window.Motion && visibleCards.length) {
          window.Motion.animate(
            visibleCards,
            { opacity: [0.01, 1], y: [14, 0] },
            { duration: 0.32, delay: window.Motion.stagger(0.04), ease: [0.16, 1, 0.3, 1] }
          );
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     10. CLICK-TO-COPY EMAIL
     -------------------------------------------------------------------------- */
  function initCopyEmail() {
    document.querySelectorAll(".copy-email-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const email = btn.getAttribute("data-copy-email") || "emmanuelajagbe6@gmail.com";
        const label = btn.querySelector(".copy-btn-label") || btn;
        const original = label.textContent;
        try {
          await navigator.clipboard.writeText(email);
          btn.classList.add("is-copied");
          label.textContent = "Copied";
          setTimeout(() => {
            btn.classList.remove("is-copied");
            label.textContent = original;
          }, 1800);
        } catch (e) {
          label.textContent = email;
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     11. INTERACTIVE CONTACT FORM (Pre-selection via ?service= + AJAX Formspree)
     -------------------------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const serviceSelect = document.getElementById("contact-service");
    if (serviceSelect) {
      const params = new URLSearchParams(window.location.search);
      const requested = params.get("service");
      if (requested) {
        for (let i = 0; i < serviceSelect.options.length; i++) {
          if (serviceSelect.options[i].value.toLowerCase() === requested.toLowerCase()) {
            serviceSelect.selectedIndex = i;
            break;
          }
        }
      }
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const statusBox = document.getElementById("form-status-box");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!submitBtn || !statusBox) return;

      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      statusBox.className = "form-status-box";
      statusBox.textContent = "";

      try {
        const res = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });

        if (res.ok) {
          form.reset();
          statusBox.setAttribute("role", "status");
          statusBox.className = "form-status-box is-visible is-success";
          statusBox.textContent = "Brief received. I review every inquiry personally and reply within 12 hours.";
          if (!prefersReduced && window.Motion) {
            window.Motion.animate(statusBox, { opacity: [0, 1], y: [8, 0] }, { duration: 0.3, ease: [0.16, 1, 0.3, 1] });
          }
        } else {
          throw new Error("Submission failed");
        }
      } catch (err) {
        statusBox.setAttribute("role", "alert");
        statusBox.className = "form-status-box is-visible is-error";
        statusBox.textContent = "Unable to send through the form right now. Email emmanuelajagbe6@gmail.com directly or message on WhatsApp.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }

  /* --------------------------------------------------------------------------
     12. MOBILE MENU DRAWER (Accessible focus management & Escape close)
     -------------------------------------------------------------------------- */
  function initMobileDrawer() {
    const menuBtn = document.querySelector(".menu-toggle-btn");
    const drawer = document.querySelector(".mobile-drawer");
    if (!menuBtn || !drawer) return;

    function closeDrawer(restoreFocus) {
      drawer.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (restoreFocus) menuBtn.focus();
    }

    menuBtn.addEventListener("click", () => {
      if (drawer.classList.contains("is-open")) {
        closeDrawer(false);
      } else {
        drawer.classList.add("is-open");
        menuBtn.setAttribute("aria-expanded", "true");
        document.body.style.overflow = "hidden";
        const firstLink = drawer.querySelector("a");
        if (firstLink) firstLink.focus();
      }
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeDrawer(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer(true);
      }
    });
  }

  /* --------------------------------------------------------------------------
     13. DYNAMIC FOOTER YEAR
     -------------------------------------------------------------------------- */
  function initFooterYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll("#footer-year, .current-year").forEach((el) => {
      if (el.textContent !== year) el.textContent = year;
    });
  }

  /* --------------------------------------------------------------------------
     5B. SCROLL-LIT STATEMENT (Immediate DOMContentLoaded, Passive Scroll rAF)
     -------------------------------------------------------------------------- */
  function initScrollLitStatement() {
    const litTarget = document.querySelector("[data-scroll-lit]");
    if (!litTarget || prefersReduced) return;

    const rawText = (litTarget.textContent || "").trim();
    if (!rawText) return;

    litTarget.setAttribute("aria-label", rawText);
    const words = rawText.split(/\s+/);
    litTarget.innerHTML = words
      .map((w) => `<span class="scroll-lit-word" aria-hidden="true">${w}</span>`)
      .join(" ");
    const wordEls = litTarget.querySelectorAll(".scroll-lit-word");

    let rafId = 0;
    function updateLit() {
      rafId = 0;
      const rect = litTarget.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startY = vh * 0.88;
      const endY = vh * 0.35;
      const progress = Math.max(0, Math.min(1, (startY - rect.top) / (startY - endY + rect.height * 0.45)));
      const total = wordEls.length;
      for (let i = 0; i < total; i++) {
        const s = i / total;
        const e = Math.min(1, (i + 2.4) / total);
        const t = Math.max(0, Math.min(1, (progress - s) / (e - s || 0.01)));
        wordEls[i].style.opacity = String((0.22 + t * 0.78).toFixed(2));
      }
    }

    updateLit();
    window.addEventListener(
      "scroll",
      () => {
        if (!rafId) rafId = requestAnimationFrame(updateLit);
      },
      { passive: true }
    );
  }

  /* --------------------------------------------------------------------------
     5C. PAGE-WIDE SCROLL TRANSITIONS & FLOATING PROGRESS RING (Every Page)
     -------------------------------------------------------------------------- */
  function initScrollTransitions() {
    // 1. Floating Scroll Progress Ring + Back-to-Top button
    if (!document.querySelector(".scroll-top-ring")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "scroll-top-ring";
      btn.setAttribute("aria-label", "Scroll back to top");
      btn.innerHTML =
        '<svg viewBox="0 0 44 44" aria-hidden="true">' +
        '<circle class="ring-track" cx="22" cy="22" r="20"></circle>' +
        '<circle class="ring-fill" cx="22" cy="22" r="20"></circle>' +
        "</svg>" +
        '<span class="ring-arrow" aria-hidden="true">&#8593;</span>';
      document.body.appendChild(btn);

      const ringFill = btn.querySelector(".ring-fill");
      const progressBar = document.querySelector(".scroll-progress-bar");
      const circumference = 2 * Math.PI * 20;
      let scrollRaf = 0;

      const updateScrollUi = () => {
        scrollRaf = 0;
        const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.max(0, Math.min(1, scrollTop / docHeight));

        if (ringFill) {
          ringFill.style.strokeDashoffset = String((circumference * (1 - ratio)).toFixed(2));
        }
        if (progressBar && !window.Motion) {
          progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }
        btn.classList.toggle("is-visible", scrollTop > 240);
      };

      updateScrollUi();
      window.addEventListener(
        "scroll",
        () => {
          if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollUi);
        },
        { passive: true }
      );

      btn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
      });
    }

    // 2. Smooth section-by-section scroll entrance on every section below hero
    if (prefersReduced || !("IntersectionObserver" in window)) return;
    const sections = Array.from(document.querySelectorAll("main > section"));
    if (sections.length <= 1) return;

    const belowFold = sections.slice(1);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.92) {
            entry.target.classList.remove("is-inview");
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -40px 0px" }
    );

    for (const sec of belowFold) {
      const rect = sec.getBoundingClientRect();
      sec.classList.add("scroll-ready");
      if (rect.top < window.innerHeight * 0.9) {
        sec.classList.add("is-inview");
      }
      observer.observe(sec);
    }
  }

  /* --------------------------------------------------------------------------
     INITIALIZATION (Immediate if DOM already ready — never misses boot)
     -------------------------------------------------------------------------- */
  activateAsyncFonts();

  let motionStarted = false;
  function tryStartMotion() {
    if (motionStarted || !window.Motion) return;
    motionStarted = true;
    initMotionEngine();
  }

  function boot() {
    initTheme();
    initLagosClock();
    initRoleRotator();
    initScrollLitStatement();
    initScrollTransitions();
    initStackExplorer();
    initProcessStepper();
    initFaqAccordion();
    initWorksCarousel();
    initProjectFilters();
    initCopyEmail();
    initContactForm();
    initMobileDrawer();
    initFooterYear();
    tryStartMotion();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }

  window.addEventListener(
    "load",
    () => {
      const schedule = window.requestIdleCallback || ((cb) => setTimeout(cb, 60));
      schedule(tryStartMotion);
    },
    { once: true }
  );
})();
