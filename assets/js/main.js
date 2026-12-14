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
     1. THEME TOGGLE (Night / Paper with zero-smear transition suppression)
     -------------------------------------------------------------------------- */
  function initTheme() {
    const raw = localStorage.getItem("eo_theme") || localStorage.getItem("theme");
    const savedTheme = raw === "paper" || raw === "light" ? "paper" : "night";
    const root = document.documentElement;

    if (root.getAttribute("data-theme") !== savedTheme) {
      root.setAttribute("data-theme", savedTheme);
    }

    document.querySelectorAll(".theme-toggle-btn").forEach((btn) => {
      btn.setAttribute("aria-label", `Switch to ${savedTheme === "night" ? "light" : "dark"} mode`);
      btn.addEventListener("click", () => {
        const current = root.getAttribute("data-theme") || "night";
        const next = current === "night" ? "paper" : "night";

        root.classList.add("theme-switching");
        root.setAttribute("data-theme", next);
        localStorage.setItem("eo_theme", next);
        btn.setAttribute("aria-label", `Switch to ${next === "night" ? "light" : "dark"} mode`);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            root.classList.remove("theme-switching");
          });
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     2. MOTION.DEV CHOREOGRAPHY (Scroll progress, reveals, staged entrances)
     -------------------------------------------------------------------------- */
  function initMotionEngine() {
    if (prefersReduced || !window.Motion) return;
    const { animate, inView, scroll, stagger } = window.Motion;

    // 2a. Top scroll progress bar
    const progressBar = document.querySelector(".scroll-progress-bar");
    if (progressBar && typeof scroll === "function") {
      scroll(animate(progressBar, { scaleX: [0, 1] }, { ease: "linear" }));
    }

    // 2b. Subtle hero badge/portrait polish (never hides already-painted LCP text)
    const heroStage = document.querySelector(".hero-portrait-stage");
    if (heroStage && typeof animate === "function") {
      animate(
        heroStage,
        { y: [8, 0] },
        { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
      );
    }

    // 2c. Scroll-triggered section & card reveals (once per group)
    if (typeof inView === "function") {
      document.querySelectorAll("[data-reveal-group]").forEach((group) => {
        inView(
          group,
          () => {
            const targets = group.querySelectorAll("[data-reveal]");
            if (!targets.length) return;
            animate(
              targets,
              { opacity: [0.01, 1], y: [16, 0] },
              { duration: 0.45, delay: stagger(0.06), ease: [0.16, 1, 0.3, 1] }
            );
          },
          { amount: 0.12 }
        );
      });
    }

    // 2d. Subtle magnetic hover pull on primary CTAs (desktop pointer only)
    if (finePointer && typeof animate === "function") {
      document.querySelectorAll(".btn-primary[data-magnetic]").forEach((btn) => {
        btn.addEventListener("pointermove", (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = Math.max(-6, Math.min(6, (e.clientX - (rect.left + rect.width / 2)) * 0.14));
          const dy = Math.max(-4, Math.min(4, (e.clientY - (rect.top + rect.height / 2)) * 0.14));
          animate(btn, { x: dx, y: dy }, { duration: 0.18, ease: [0.16, 1, 0.3, 1] });
        });
        btn.addEventListener("pointerleave", () => {
          animate(btn, { x: 0, y: 0 }, { duration: 0.28, ease: [0.16, 1, 0.3, 1] });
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
     4. ROLE ROTATOR (Pure CSS visibility + transform — zero layout thrash)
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
     5. SELECTED WORKS CAROUSEL (Zero Forced Reflow via ResizeObserver)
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
     6. INTERACTIVE PROJECT CATEGORY FILTERS (projects.html)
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
            { opacity: [0.01, 1], y: [10, 0] },
            { duration: 0.3, delay: window.Motion.stagger(0.04), ease: [0.16, 1, 0.3, 1] }
          );
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. CLICK-TO-COPY EMAIL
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
     8. INTERACTIVE CONTACT FORM (Pre-selection via ?service= + AJAX Formspree)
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
     9. MOBILE MENU DRAWER (Accessible focus management & Escape close)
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
     10. DYNAMIC FOOTER YEAR
     -------------------------------------------------------------------------- */
  function initFooterYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll("#footer-year, .current-year").forEach((el) => {
      if (el.textContent !== year) el.textContent = year;
    });
  }

  /* --------------------------------------------------------------------------
     INITIALIZATION
     -------------------------------------------------------------------------- */
  activateAsyncFonts();
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initLagosClock();
    initRoleRotator();
    initWorksCarousel();
    initProjectFilters();
    initCopyEmail();
    initContactForm();
    initMobileDrawer();
    initFooterYear();
  });

  window.addEventListener("load", () => {
    const schedule = window.requestIdleCallback || ((cb) => setTimeout(cb, 80));
    schedule(() => initMotionEngine());
  });
})();
