// Projects Real Screenshot Gallery Lightbox — ES2026 Module
const GALLERY_LABELS = ["Desktop Cover", "Inside View", "Mobile View (390px)"];

let currentSlug = null;
let currentIdx = 0;
let currentTitle = "";

function buildGalleryDOM() {
  if (document.getElementById("projGalleryModal")) return;
  const el = document.createElement("div");
  el.id = "projGalleryModal";
  el.className = "proj-gallery-modal";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "Project screenshot gallery");
  el.innerHTML = `
    <div class="proj-gallery-top">
      <div>
        <strong id="pgTitle" style="font-family:var(--font-display); font-size:1.1rem;">Project</strong>
        <span id="pgCounter" class="mono-sm" style="color:#94A3B8; margin-left:10px;">1 / 3</span>
      </div>
      <button type="button" id="pgClose" class="btn btn-secondary" style="padding:8px 14px; font-size:0.85rem;">Close</button>
    </div>
    <div class="proj-gallery-stage" id="pgStage">
      <button type="button" id="pgPrev" class="proj-gallery-nav proj-gallery-prev" aria-label="Previous screenshot">&lsaquo;</button>
      <img id="pgImg" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1280' height='800'/%3E" width="1280" height="800" alt="Project screenshot">
      <button type="button" id="pgNext" class="proj-gallery-nav proj-gallery-next" aria-label="Next screenshot">&rsaquo;</button>
    </div>
    <div class="proj-gallery-foot">
      <span id="pgLabel" class="mono-sm">Desktop Cover</span>
      <div class="proj-gallery-dots" id="pgDots"></div>
    </div>
  `;
  document.body.appendChild(el);

  el.querySelector("#pgClose")?.addEventListener("click", closeGallery);
  el.querySelector("#pgPrev")?.addEventListener("click", () => stepGallery(-1));
  el.querySelector("#pgNext")?.addEventListener("click", () => stepGallery(1));
  el.addEventListener("click", (e) => {
    if (e.target.id === "projGalleryModal" || e.target.id === "pgStage") closeGallery();
  });

  let startX = 0;
  el.querySelector("#pgStage")?.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].clientX;
  }, { passive: true });
  el.querySelector("#pgStage")?.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 42) stepGallery(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (!el.classList.contains("is-open")) return;
    if (e.key === "Escape") closeGallery();
    if (e.key === "ArrowRight") stepGallery(1);
    if (e.key === "ArrowLeft") stepGallery(-1);
  });
}

function renderGallery() {
  const modal = document.getElementById("projGalleryModal");
  if (!modal || !currentSlug) return;
  const img = modal.querySelector("#pgImg");
  const title = modal.querySelector("#pgTitle");
  const counter = modal.querySelector("#pgCounter");
  const label = modal.querySelector("#pgLabel");
  const dots = modal.querySelector("#pgDots");

  const src = `assets/images/projects/real/${currentSlug}/0${currentIdx + 1}.jpg`;
  if (img) {
    img.src = src;
    img.alt = `${currentTitle} — ${GALLERY_LABELS[currentIdx]}`;
  }
  if (title) title.textContent = currentTitle;
  if (counter) counter.textContent = `${currentIdx + 1} / 3`;
  if (label) label.textContent = GALLERY_LABELS[currentIdx];
  if (dots) {
    dots.innerHTML = [0, 1, 2].map((i) =>
      `<button type="button" class="proj-gallery-dot${i === currentIdx ? " is-active" : ""}" data-pg-dot="${i}" aria-label="View ${GALLERY_LABELS[i]}"></button>`
    ).join("");
    dots.querySelectorAll("[data-pg-dot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentIdx = Number(btn.dataset.pgDot);
        renderGallery();
      });
    });
  }
}

function openGallery(slug, title) {
  buildGalleryDOM();
  currentSlug = slug;
  currentTitle = title;
  currentIdx = 0;
  renderGallery();
  document.getElementById("projGalleryModal")?.classList.add("is-open");
  document.body.style.overflow = "hidden";
}

function closeGallery() {
  document.getElementById("projGalleryModal")?.classList.remove("is-open");
  document.body.style.overflow = "";
}

function stepGallery(delta) {
  currentIdx = (currentIdx + delta + 3) % 3;
  renderGallery();
}

function initProjectGalleries() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-gallery-slug]");
    if (!btn) return;
    e.preventDefault();
    openGallery(btn.dataset.gallerySlug, btn.dataset.galleryTitle || btn.dataset.gallerySlug);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initProjectGalleries, { once: true });
} else {
  initProjectGalleries();
}
