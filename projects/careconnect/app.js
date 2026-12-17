// CareConnect Patient Booking — ES2026 Module
const state = {
  specialty: null,
  dateLabel: null,
  time: null,
};

const el = (id) => document.getElementById(id);

function buildUpcomingDates() {
  const picker = el("date-picker");
  if (!picker) return;
  const dayFmt = new Intl.DateTimeFormat("en-US", { weekday: "short" });
  const fullFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
  const now = new Date();
  const frag = document.createDocumentFragment();

  for (let offset = 0; offset < 3; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const label = offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : dayFmt.format(d);
    const fullLabel = fullFmt.format(d);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = offset === 0 ? "date-card active" : "date-card";
    btn.dataset.date = fullLabel;
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", offset === 0 ? "true" : "false");
    btn.innerHTML = `<span class="day">${label}</span><span class="num">${d.getDate()}</span>`;

    if (offset === 0) state.dateLabel = fullLabel;

    btn.addEventListener("click", () => {
      state.dateLabel = fullLabel;
      picker.querySelectorAll(".date-card").forEach((c) => {
        const active = c === btn;
        c.classList.toggle("active", active);
        c.setAttribute("aria-checked", active ? "true" : "false");
      });
    });

    frag.appendChild(btn);
  }

  picker.replaceChildren(frag);
}

function updateProgress(stepNum) {
  for (let i = 1; i <= 3; i++) {
    el(`p-step${i}`)?.classList.toggle("active", i <= stepNum);
  }
}

function goToStep(stepNum) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active-screen"));
  el(`step${stepNum}`)?.classList.add("active-screen");
  updateProgress(stepNum);

  if (stepNum === 2 && el("selected-doc")) {
    el("selected-doc").textContent = state.specialty ?? "";
  }
  if (stepNum === 3) {
    if (el("final-doc")) el("final-doc").textContent = state.specialty ?? "--";
    if (el("final-date")) el("final-date").textContent = state.dateLabel ?? "--";
    if (el("final-time")) el("final-time").textContent = state.time ?? "--";
  }
}

function resetBooking() {
  state.specialty = null;
  state.time = null;
  document.querySelectorAll(".option-card, .time-slot").forEach((n) => n.classList.remove("selected"));
  if (el("btn-step1")) el("btn-step1").disabled = true;
  if (el("btn-step2")) el("btn-step2").disabled = true;
  buildUpcomingDates();
  goToStep(1);
}

function initCareConnect() {
  buildUpcomingDates();

  document.querySelectorAll(".option-card[data-specialty]").forEach((card) => {
    card.addEventListener("click", () => {
      state.specialty = card.dataset.specialty;
      document.querySelectorAll(".option-card").forEach((c) => c.classList.toggle("selected", c === card));
      if (el("btn-step1")) el("btn-step1").disabled = false;
    });
  });

  document.querySelectorAll(".time-slot[data-time]").forEach((slot) => {
    slot.addEventListener("click", () => {
      state.time = slot.dataset.time;
      document.querySelectorAll(".time-slot").forEach((s) => s.classList.toggle("selected", s === slot));
      if (el("btn-step2")) el("btn-step2").disabled = false;
    });
  });

  el("btn-step1")?.addEventListener("click", () => goToStep(2));
  el("btn-back-1")?.addEventListener("click", () => goToStep(1));
  el("btn-step2")?.addEventListener("click", () => goToStep(3));
  el("btn-restart")?.addEventListener("click", resetBooking);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCareConnect, { once: true });
} else {
  initCareConnect();
}
