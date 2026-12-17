// Jaoos Luxury Estates — ES2026 Interactive Search, Calculator & Consultation
const el = (id) => document.getElementById(id);

const ngnFmt = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

function filterListings(event) {
  event?.preventDefault();
  const locQuery = (el("searchLocation")?.value ?? "").trim().toLowerCase();
  const typeQuery = (el("searchType")?.value ?? "all").toLowerCase();
  const maxBudget = Number.parseFloat(el("searchBudget")?.value ?? "");
  const cards = document.querySelectorAll("#propertyGrid .property-card");

  let visible = 0;
  for (const card of cards) {
    const loc = (card.dataset.location ?? "").toLowerCase();
    const type = (card.dataset.type ?? "").toLowerCase();
    const price = Number.parseFloat(card.dataset.price ?? "0");

    const matchLoc = !locQuery || loc.includes(locQuery);
    const matchType = typeQuery === "all" || type === typeQuery;
    const matchBudget = !Number.isFinite(maxBudget) || price <= maxBudget;

    const show = matchLoc && matchType && matchBudget;
    card.classList.toggle("is-hidden", !show);
    if (show) visible++;
  }

  const status = el("searchStatus");
  if (status) {
    status.textContent =
      visible > 0
        ? `Showing ${visible} matching ${visible === 1 ? "residence" : "residences"}.`
        : "No residences match that filter. Click Reset Filter to view all listings.";
  }

  if (event) {
    el("listings")?.scrollIntoView({ behavior: "smooth" });
  }
}

function resetFilters() {
  if (el("searchLocation")) el("searchLocation").value = "";
  if (el("searchType")) el("searchType").value = "all";
  if (el("searchBudget")) el("searchBudget").value = "";
  filterListings();
}

function updateMortgage() {
  const priceM = Number.parseFloat(el("calcPrice")?.value ?? "620");
  const downPct = Number.parseFloat(el("calcDown")?.value ?? "30");
  const years = Number.parseFloat(el("calcYears")?.value ?? "10");

  const priceNgn = priceM * 1_000_000;
  const deposit = priceNgn * (downPct / 100);
  const principal = Math.max(0, priceNgn - deposit);
  const monthlyRate = 0.16 / 12;
  const months = years * 12;
  const monthly =
    principal > 0
      ? (principal * (monthlyRate * (1 + monthlyRate) ** months)) / ((1 + monthlyRate) ** months - 1)
      : 0;

  if (el("calcPriceVal")) el("calcPriceVal").textContent = `\u20A6${priceM}M`;
  if (el("calcDownVal")) el("calcDownVal").textContent = `${downPct}%`;
  if (el("calcYearsVal")) el("calcYearsVal").textContent = `${years} Years`;
  if (el("calcMonthly")) el("calcMonthly").textContent = `${ngnFmt.format(monthly)} / mo`;
  if (el("calcLoan")) el("calcLoan").textContent = ngnFmt.format(principal);
  if (el("calcDeposit")) el("calcDeposit").textContent = ngnFmt.format(deposit);
}

function initJaoos() {
  el("jaoosSearchForm")?.addEventListener("submit", filterListings);
  el("resetFilterBtn")?.addEventListener("click", resetFilters);

  for (const id of ["calcPrice", "calcDown", "calcYears"]) {
    el(id)?.addEventListener("input", updateMortgage);
  }
  updateMortgage();

  el("jaoosConsultForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = el("consultName")?.value.trim() || "Client";
    if (el("consultStatus")) {
      el("consultStatus").textContent = `Request logged for ${name}. This is an interactive portfolio prototype.`;
    }
    e.currentTarget.reset();
  });

  if (el("jaoosYear")) el("jaoosYear").textContent = String(new Date().getFullYear());
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initJaoos, { once: true });
} else {
  initJaoos();
}
