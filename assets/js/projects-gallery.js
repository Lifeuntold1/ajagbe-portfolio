// Projects Portfolio Engine — JSON-Driven Grid + Filters + Case Study & 3-View Screenshot Modal
// Single source of truth: ./data/projects.json
// ES2026 Module. CSP-clean. Zero inline handlers.

const GALLERY_LABELS = ["Desktop Cover", "Inside View", "Mobile View (390px)"];

const state = {
  items: [],
  filtered: [],
  status: "all",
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

function badgeClass(status) {
  if (status === "live") return "status-badge status-badge--live";
  if (status === "prototype") return "status-badge status-badge--prototype";
  return "status-badge status-badge--progress";
}

function buildModalDOM() {
  if ($("projGalleryModal")) return;
  const el = document.createElement("div");
  el.id = "projGalleryModal";
  el.className = "proj-gallery-modal";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "Project case study and screenshot gallery");
  el.innerHTML = `
    <div class="proj-gallery-top">
      <div>
        <strong id="pgTitle" style="font-family:var(--font-display); font-size:1.15rem;">Project</strong>
        <span id="pgCounter" class="mono-sm" style="color:#94A3B8; margin-left:10px;"></span>
      </div>
      <button type="button" id="pgClose" class="btn btn-secondary" style="padding:8px 14px; font-size:0.85rem;">Close</button>
    </div>
    <div class="proj-modal-scroll">
      <div class="proj-gallery-stage" id="pgStage">
        <button type="button" id="pgPrev" class="proj-gallery-nav proj-gallery-prev" aria-label="Previous screenshot">&lsaquo;</button>
        <img id="pgImg" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1280' height='800'/%3E" width="1280" height="800" alt="Project screenshot">
        <button type="button" id="pgNext" class="proj-gallery-nav proj-gallery-next" aria-label="Next screenshot">&rsaquo;</button>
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

  const shots = item.screenshots || [];
  const hasShots = shots.length > 0;
  const stage = $("pgStage");
  const img = $("pgImg");
  const title = $("pgTitle");
  const counter = $("pgCounter");
  const label = $("pgLabel");
  const dots = $("pgDots");
  const brief = $("pgBrief");

  if (title) title.textContent = item.title;

  if (hasShots) {
    stage?.removeAttribute("hidden");
    const safeIdx = state.slideIdx % shots.length;
    if (img) {
      img.src = shots[safeIdx];
      img.alt = `${item.title} — ${GALLERY_LABELS[safeIdx] || `View ${safeIdx + 1}`}`;
    }
    if (counter) counter.textContent = `${safeIdx + 1} / ${shots.length}`;
    if (label) label.textContent = GALLERY_LABELS[safeIdx] || `Screenshot ${safeIdx + 1}`;
    if (dots) {
      dots.innerHTML = shots.map((_, i) =>
        `<button type="button" class="proj-gallery-dot${i === safeIdx ? " is-active" : ""}" data-pg-dot="${i}" aria-label="View screenshot ${i + 1}"></button>`
      ).join("");
      dots.querySelectorAll("[data-pg-dot]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.slideIdx = Number(btn.dataset.pgDot);
          renderModal();
        });
      });
    }
  } else {
    stage?.setAttribute("hidden", "");
    if (counter) counter.textContent = "Private repo / Case study";
    if (label) label.textContent = "";
    if (dots) dots.innerHTML = "";
  }

  if (brief) {
    const extBtn = item.liveUrl
      ? `<a href="${escapeHtml(item.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding:10px 18px; font-size:0.875rem;">Visit Live Site &rarr;</a>`
      : item.demoUrl
        ? `<a href="${escapeHtml(item.demoUrl)}" class="btn btn-secondary" style="padding:10px 18px; font-size:0.875rem;">Open Live Demo &rarr;</a>`
        : "";
    brief.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
        <span class="${badgeClass(item.status)}">${escapeHtml(item.statusLabel)}</span>
        <span class="mono-sm" style="color:#94A3B8;">${escapeHtml(item.category)} &middot; Role: ${escapeHtml(item.role || "Developer")}</span>
      </div>
      <div class="proj-brief-grid">
        <div>
          <strong class="mono-sm" style="color:var(--accent); display:block; margin-bottom:4px;">Problem</strong>
          <p style="margin:0; color:#CBD5E1; font-size:0.95rem; line-height:1.6;">${escapeHtml(item.problem)}</p>
        </div>
        <div>
          <strong class="mono-sm" style="color:var(--accent); display:block; margin-bottom:4px;">What I Built</strong>
          <p style="margin:0; color:#CBD5E1; font-size:0.95rem; line-height:1.6;">${escapeHtml(item.solution)}</p>
        </div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin:16px 0;">
        ${(item.tools || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap; padding-top:12px; border-top:1px solid rgba(255,255,255,0.12);">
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
  if (!len) return;
  state.slideIdx = (state.slideIdx + delta + len) % len;
  renderModal();
}

function applyFilters() {
  const q = state.search.trim().toLowerCase();
  state.filtered = state.items.filter((it) => {
    const matchStatus = state.status === "all" || it.status === state.status;
    const matchCat = state.category === "all" || it.category === state.category;
    const matchQ = !q
      || it.title.toLowerCase().includes(q)
      || it.summary.toLowerCase().includes(q)
      || it.category.toLowerCase().includes(q)
      || (it.tools || []).some((t) => t.toLowerCase().includes(q));
    return matchStatus && matchCat && matchQ;
  });
  renderGrid();
}

function renderGrid() {
  const grid = $("projDynamicGrid");
  const statusEl = $("projects-filter-status");
  const moreWrap = $("projLoadMoreWrap");
  if (!grid) return;

  const visible = state.showAll ? state.filtered : state.filtered.slice(0, 12);
  if (statusEl) {
    statusEl.textContent = `Showing ${visible.length} of ${state.filtered.length} projects.`;
  }

  grid.innerHTML = visible.map((it) => {
    const hasShot = Boolean(it.cover);
    const shotCount = it.screenshots?.length || 0;
    const mediaHtml = hasShot
      ? `<div class="proj-card-media" data-open-id="${escapeHtml(it.id)}" role="button" tabindex="0" aria-label="Open ${escapeHtml(it.title)} case study">
          <img src="${escapeHtml(it.cover)}" alt="Real screenshot of ${escapeHtml(it.title)}" width="1280" height="800" loading="lazy" decoding="async">
        </div>`
      : `<div class="proj-card-media proj-card-media--text" data-open-id="${escapeHtml(it.id)}" role="button" tabindex="0" aria-label="Open ${escapeHtml(it.title)} case study">
          <span class="mono-sm" style="color:var(--accent); text-transform:uppercase;">${escapeHtml(it.category)}</span>
          <strong style="font-family:var(--font-display); font-size:1.25rem; color:var(--ink);">${escapeHtml(it.title)}</strong>
          <span class="mono-sm" style="color:var(--muted);">Private codebase &middot; Click for brief</span>
        </div>`;

    const actionLink = it.liveUrl
      ? `<a href="${escapeHtml(it.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding:8px 14px; font-size:0.82rem;">Live &rarr;</a>`
      : it.demoUrl
        ? `<a href="${escapeHtml(it.demoUrl)}" class="btn btn-secondary" style="padding:8px 14px; font-size:0.82rem;">Demo &rarr;</a>`
        : "";

    return `
      <article class="proj-grid-card" id="${escapeHtml(it.id)}">
        ${mediaHtml}
        <div class="proj-card-body">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="${badgeClass(it.status)}">${escapeHtml(it.statusLabel)}</span>
            <span class="mono-sm" style="color:var(--muted);">${escapeHtml(it.category)}</span>
          </div>
          <h2 class="proj-card-title">${escapeHtml(it.title)}</h2>
          <p class="proj-card-summary">${escapeHtml(it.summary)}</p>
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:12px;">
            ${(it.tools || []).slice(0, 3).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
          </div>
          <div class="proj-card-actions">
            <button type="button" class="btn btn-primary" data-open-id="${escapeHtml(it.id)}" style="padding:8px 14px; font-size:0.82rem;">
              ${shotCount ? `Case Study (${shotCount})` : "Read Brief"}
            </button>
            ${actionLink}
          </div>
        </div>
      </article>
    `;
  }).join("");

  if (moreWrap) {
    if (state.filtered.length > 12 && !state.showAll) {
      moreWrap.removeAttribute("hidden");
      const btn = $("projLoadMoreBtn");
      if (btn) btn.textContent = `Show All ${state.filtered.length} Projects`;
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

function updateTabCounts() {
  const counts = { all: state.items.length, live: 0, prototype: 0, research: 0, progress: 0 };
  for (const it of state.items) {
    if (counts[it.status] !== undefined) counts[it.status]++;
  }
  document.querySelectorAll("[data-proj-status]").forEach((btn) => {
    const s = btn.dataset.projStatus;
    if (counts[s] !== undefined) {
      const label = btn.dataset.label || btn.textContent.replace(/\s*\(\d+\)/, "");
      btn.textContent = `${label} (${counts[s]})`;
    }
  });
}

async function initProjectsPage() {
  const grid = $("projDynamicGrid");
  if (!grid) return;

  try {
    const res = await fetch("data/projects.json?v=20261227");
    const data = await res.json();
    state.items = data.items || [];
  } catch (err) {
    console.error("Failed to load projects.json:", err);
    return;
  }

  updateTabCounts();

  // Populate category select
  const catSel = $("projCategorySelect");
  if (catSel) {
    const cats = [...new Set(state.items.map((x) => x.category))];
    catSel.innerHTML = `<option value="all">All Categories</option>` + cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    catSel.addEventListener("change", (e) => {
      state.category = e.target.value;
      applyFilters();
    });
  }

  document.querySelectorAll("[data-proj-status]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.status = btn.dataset.projStatus;
      document.querySelectorAll("[data-proj-status]").forEach((b) => b.classList.toggle("is-active", b === btn));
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

  // Check hash deep link (e.g. projects.html#physlab)
  const hash = window.location.hash.replace("#", "");
  if (hash) {
    state.showAll = true;
  }
  applyFilters();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initProjectsPage, { once: true });
} else {
  initProjectsPage();
}
