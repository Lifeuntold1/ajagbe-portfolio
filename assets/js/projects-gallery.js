// Client-Clean Projects Portfolio Engine — Single Source: ./data/projects.json
// Zero internal jargon, zero numbering spam, real frontend screenshots only.
// ES2026 Module. CSP-clean.

const GALLERY_LABELS = ["Desktop View", "Inside View", "Mobile View"];

const state = {
  items: [],
  filtered: [],
  category: "all",
  search: "",
  showAll: false,
  modalItem: null,
  slideIdx: 0,
};

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildModalDOM() {
  if ($("projGalleryModal")) return;
  const el = document.createElement("div");
  el.id = "projGalleryModal";
  el.className = "proj-gallery-modal";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "Project preview and details");
  el.innerHTML = `
    <div class="proj-gallery-top">
      <div>
        <strong id="pgTitle" style="font-family:var(--font-display); font-size:1.15rem;">Project</strong>
      </div>
      <button type="button" id="pgClose" class="btn btn-secondary" style="padding:8px 14px; font-size:0.85rem;">Close</button>
    </div>
    <div class="proj-modal-scroll">
      <div class="proj-gallery-stage" id="pgStage">
        <button type="button" id="pgPrev" class="proj-gallery-nav proj-gallery-prev" aria-label="Previous view">&lsaquo;</button>
        <img id="pgImg" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1280' height='800'/%3E" width="1280" height="800" alt="Project screenshot">
        <button type="button" id="pgNext" class="proj-gallery-nav proj-gallery-next" aria-label="Next view">&rsaquo;</button>
      </div>
      <div class="proj-gallery-foot" style="max-width:960px; width:100%; margin:0 auto;">
        <span id="pgLabel" class="mono-sm" style="color:#CBD5E1;"></span>
        <div class="proj-gallery-dots" id="pgDots"></div>
      </div>
      <div class="proj-modal-brief" id="pgBrief"></div>
    </div>
  `;
  document.body.appendChild(el);

  el.querySelector("#pgClose")?.addEventListener("click", closeModal);
  el.querySelector("#pgPrev")?.addEventListener("click", () => stepSlide(-1));
  el.querySelector("#pgNext")?.addEventListener("click", () => stepSlide(1));
  el.addEventListener("click", (e) => {
    if (e.target.id === "projGalleryModal") closeModal();
  });

  let startX = 0;
  el.querySelector("#pgStage")?.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].clientX;
  }, { passive: true });
  el.querySelector("#pgStage")?.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 42) stepSlide(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (!el.classList.contains("is-open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowRight") stepSlide(1);
    if (e.key === "ArrowLeft") stepSlide(-1);
  });
}

function renderModal() {
  const modal = $("projGalleryModal");
  const item = state.modalItem;
  if (!modal || !item) return;

  const shots = item.screenshots?.length ? item.screenshots : (item.cover ? [item.cover] : []);
  const img = $("pgImg");
  const title = $("pgTitle");
  const label = $("pgLabel");
  const dots = $("pgDots");
  const brief = $("pgBrief");

  if (title) title.textContent = item.title;

  const safeIdx = shots.length ? state.slideIdx % shots.length : 0;
  const activeSrc = shots[safeIdx] || "";
  const viewLabel = activeSrc.includes("-mobile") || activeSrc.endsWith("/03.jpg")
    ? "Mobile View"
    : activeSrc.endsWith("/02.jpg")
      ? "Inside View"
      : "Desktop View";
  if (img && activeSrc) {
    img.src = activeSrc;
    img.alt = `${item.title} — ${viewLabel}`;
  }
  if (label) label.textContent = viewLabel;

  const showNav = shots.length > 1;
  $("pgPrev")?.toggleAttribute("hidden", !showNav);
  $("pgNext")?.toggleAttribute("hidden", !showNav);

  if (dots) {
    dots.innerHTML = showNav
      ? shots.map((_, i) =>
          `<button type="button" class="proj-gallery-dot${i === safeIdx ? " is-active" : ""}" data-pg-dot="${i}" aria-label="${GALLERY_LABELS[i] || "View"}"></button>`
        ).join("")
      : "";
    dots.querySelectorAll("[data-pg-dot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.slideIdx = Number(btn.dataset.pgDot);
        renderModal();
      });
    });
  }

  if (brief) {
    const extBtn = item.liveUrl
      ? `<a href="${escapeHtml(item.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding:10px 18px; font-size:0.875rem;">Visit Live Site &rarr;</a>`
      : item.demoUrl
        ? `<a href="${escapeHtml(item.demoUrl)}" class="btn btn-secondary" style="padding:10px 18px; font-size:0.875rem;">Open Live Preview &rarr;</a>`
        : "";
    brief.innerHTML = `
      <div class="proj-brief-grid">
        <div>
          <strong class="mono-sm" style="color:var(--accent); display:block; margin-bottom:4px;">The Challenge</strong>
          <p style="margin:0; color:#CBD5E1; font-size:0.95rem; line-height:1.6;">${escapeHtml(item.problem)}</p>
        </div>
        <div>
          <strong class="mono-sm" style="color:var(--accent); display:block; margin-bottom:4px;">What Was Delivered</strong>
          <p style="margin:0; color:#CBD5E1; font-size:0.95rem; line-height:1.6;">${escapeHtml(item.solution)}</p>
        </div>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:18px; padding-top:14px; border-top:1px solid rgba(255,255,255,0.12);">
        <button type="button" class="btn btn-primary" data-book-service="${escapeHtml(item.bookService || "web-apps")}" id="pgBookBtn" style="padding:10px 18px; font-size:0.875rem;">Book Similar Build</button>
        ${extBtn}
      </div>
    `;
    brief.querySelector("#pgBookBtn")?.addEventListener("click", () => {
      closeModal();
    });
  }
}

function openModal(item) {
  buildModalDOM();
  state.modalItem = item;
  state.slideIdx = 0;
  renderModal();
  $("projGalleryModal")?.classList.add("is-open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  $("projGalleryModal")?.classList.remove("is-open");
  document.body.style.overflow = "";
}

function stepSlide(delta) {
  const len = state.modalItem?.screenshots?.length || 0;
  if (len <= 1) return;
  state.slideIdx = (state.slideIdx + delta + len) % len;
  renderModal();
}

function applyFilters() {
  const q = state.search.trim().toLowerCase();
  state.filtered = state.items.filter((it) => {
    const matchCat = state.category === "all" || it.category === state.category;
    const matchQ = !q
      || it.title.toLowerCase().includes(q)
      || it.summary.toLowerCase().includes(q)
      || it.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
  renderGrid();
}

function renderGrid() {
  const grid = $("projDynamicGrid");
  const moreWrap = $("projLoadMoreWrap");
  if (!grid) return;

  const visible = state.showAll ? state.filtered : state.filtered.slice(0, 12);

  if (visible.length === 0) {
    grid.innerHTML = `<p style="color:var(--muted); grid-column:1 / -1;">No matching projects found. Clear your search to see all work.</p>`;
    moreWrap?.setAttribute("hidden", "");
    return;
  }

  grid.innerHTML = visible.map((it) => {
    const actionLink = it.liveUrl
      ? `<a href="${escapeHtml(it.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding:8px 14px; font-size:0.82rem;">Live Site &rarr;</a>`
      : it.demoUrl
        ? `<a href="${escapeHtml(it.demoUrl)}" class="btn btn-secondary" style="padding:8px 14px; font-size:0.82rem;">Open Preview &rarr;</a>`
        : "";

    return `
      <article class="proj-grid-card" id="${escapeHtml(it.id)}">
        <div class="proj-card-media" data-open-id="${escapeHtml(it.id)}" role="button" tabindex="0" aria-label="View ${escapeHtml(it.title)}">
          <img src="${escapeHtml(it.cover)}" alt="${escapeHtml(it.title)} interface preview" width="1280" height="800" loading="lazy" decoding="async">
        </div>
        <div class="proj-card-body">
          <span class="mono-sm" style="color:var(--accent);">${escapeHtml(it.category)}</span>
          <h2 class="proj-card-title">${escapeHtml(it.title)}</h2>
          <p class="proj-card-summary">${escapeHtml(it.summary)}</p>
          <div class="proj-card-actions">
            <button type="button" class="btn btn-primary" data-open-id="${escapeHtml(it.id)}" style="padding:8px 14px; font-size:0.82rem;">View Project</button>
            ${actionLink}
          </div>
        </div>
      </article>
    `;
  }).join("");

  if (moreWrap) {
    if (state.filtered.length > 12 && !state.showAll) {
      moreWrap.removeAttribute("hidden");
    } else {
      moreWrap.setAttribute("hidden", "");
    }
  }

  grid.querySelectorAll("[data-open-id]").forEach((el) => {
    const go = () => {
      const item = state.items.find((x) => x.id === el.dataset.openId);
      if (item) openModal(item);
    };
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
}

async function initProjectsPage() {
  const grid = $("projDynamicGrid");
  if (!grid) return;

  try {
    const res = await fetch("data/projects.json?v=20261227b");
    const data = await res.json();
    state.items = data.items || [];
  } catch (err) {
    console.error("Failed to load projects.json:", err);
    return;
  }

  document.querySelectorAll("[data-proj-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.projCat;
      document.querySelectorAll("[data-proj-cat]").forEach((b) => b.classList.toggle("is-active", b === btn));
      applyFilters();
    });
  });

  $("projSearchInput")?.addEventListener("input", (e) => {
    state.search = e.target.value;
    applyFilters();
  });

  $("projLoadMoreBtn")?.addEventListener("click", () => {
    state.showAll = true;
    renderGrid();
  });

  if (window.location.hash) {
    state.showAll = true;
  }
  applyFilters();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initProjectsPage, { once: true });
} else {
  initProjectsPage();
}
