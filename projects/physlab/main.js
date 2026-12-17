// PhysLab Data Visualizer — ES2026 Module
const PRESETS = new Map([
  [
    "ohm",
    {
      title: "Ohm's Law Verification (V vs I)",
      xLabel: "Current I (A)",
      yLabel: "Voltage V (V)",
      data: "0.5, 1.02\n1.0, 2.05\n1.5, 2.98\n2.0, 4.04\n2.5, 5.01\n3.0, 6.08",
    },
  ],
  [
    "hooke",
    {
      title: "Hooke's Law Spring Extension (F vs e)",
      xLabel: "Extension e (cm)",
      yLabel: "Force F (N)",
      data: "2.0, 0.49\n4.1, 0.98\n6.0, 1.47\n8.2, 1.96\n10.1, 2.45\n12.0, 2.94",
    },
  ],
  [
    "pendulum",
    {
      title: "Simple Pendulum Period Squared (T^2 vs L)",
      xLabel: "Length L (m)",
      yLabel: "Period Squared T^2 (s^2)",
      data: "0.20, 0.81\n0.40, 1.62\n0.60, 2.41\n0.80, 3.24\n1.00, 4.03\n1.20, 4.82",
    },
  ],
]);

let chartInstance = null;

const el = (id) => document.getElementById(id);

function parseDataPoints(raw) {
  const points = [];
  for (const line of raw.trim().split(/\r?\n/)) {
    const [rawX, rawY] = line.split(",");
    if (rawX === undefined || rawY === undefined) continue;
    const x = Number.parseFloat(rawX.trim());
    const y = Number.parseFloat(rawY.trim());
    if (Number.isFinite(x) && Number.isFinite(y)) {
      points.push({ x, y });
    }
  }
  return points;
}

function computeLinearRegression(points) {
  const n = points.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (const { x, y } of points) {
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  }

  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return null;

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  const meanY = sumY / n;

  let ssTot = 0;
  let ssRes = 0;
  for (const { x, y } of points) {
    const pred = slope * x + intercept;
    ssTot += (y - meanY) ** 2;
    ssRes += (y - pred) ** 2;
  }

  const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot);
  return { slope, intercept, r2 };
}

function renderTable(points) {
  const tbody = document.querySelector("#pointsTable tbody");
  if (!tbody) return;
  const frag = document.createDocumentFragment();
  for (const { x, y } of points) {
    const tr = document.createElement("tr");
    const tdX = document.createElement("td");
    const tdY = document.createElement("td");
    tdX.textContent = String(x);
    tdY.textContent = String(y);
    tr.append(tdX, tdY);
    frag.appendChild(tr);
  }
  tbody.replaceChildren(frag);
}

function renderChart(title, xLabel, yLabel, points, reg) {
  const canvas = el("myChart");
  if (!canvas || typeof window.Chart !== "function") return;
  const ctx = canvas.getContext("2d");

  chartInstance?.destroy();

  const xs = points.map((p) => p.x);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const pad = (maxX - minX) * 0.1 || 0.5;
  const startX = minX - pad;
  const endX = maxX + pad;

  const lineData = [
    { x: startX, y: reg.slope * startX + reg.intercept },
    { x: endX, y: reg.slope * endX + reg.intercept },
  ];

  const scaleCalculatorPlugin = {
    id: "scaleCalculator",
    afterLayout(chart) {
      const { x: xScale, y: yScale } = chart.scales;
      const xDivs = Math.max(1, (xScale?.ticks?.length ?? 2) - 1);
      const yDivs = Math.max(1, (yScale?.ticks?.length ?? 2) - 1);
      const xStep = ((xScale?.max ?? 1) - (xScale?.min ?? 0)) / xDivs;
      const yStep = ((yScale?.max ?? 1) - (yScale?.min ?? 0)) / yDivs;
      const scaleEl = el("scaleDisplay");
      if (scaleEl) {
        scaleEl.textContent = `X-Axis: ${xStep.toPrecision(2)} units/div | Y-Axis: ${yStep.toPrecision(2)} units/div`;
      }
    },
  };

  const whiteBgPlugin = {
    id: "customCanvasBackgroundColor",
    beforeDraw(chart, _args, options) {
      const { ctx: c } = chart;
      c.save();
      c.globalCompositeOperation = "destination-over";
      c.fillStyle = options?.color ?? "#ffffff";
      c.fillRect(0, 0, chart.width, chart.height);
      c.restore();
    },
  };

  chartInstance = new window.Chart(ctx, {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Measured Data",
          data: points,
          backgroundColor: "rgba(16, 185, 129, 0.85)",
          borderColor: "#047857",
          pointRadius: 6,
          pointHoverRadius: 8,
        },
        {
          type: "line",
          label: "Line of Best Fit",
          data: lineData,
          borderColor: "#0f172a",
          borderWidth: 2,
          fill: false,
          pointRadius: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: 20 },
      plugins: {
        title: { display: true, text: title, font: { size: 17 }, color: "#0f172a" },
        legend: { labels: { color: "#0f172a" } },
        customCanvasBackgroundColor: { color: "#ffffff" },
      },
      scales: {
        x: {
          type: "linear",
          position: "bottom",
          title: { display: true, text: xLabel, color: "#0f172a", font: { weight: "bold" } },
          grid: { color: "#cbd5e1" },
          ticks: { color: "#0f172a" },
        },
        y: {
          title: { display: true, text: yLabel, color: "#0f172a", font: { weight: "bold" } },
          grid: { color: "#cbd5e1" },
          ticks: { color: "#0f172a" },
        },
      },
    },
    plugins: [scaleCalculatorPlugin, whiteBgPlugin],
  });
}

function generateGraph() {
  const feedback = el("physFeedback");
  const raw = el("dataInput")?.value ?? "";
  const title = el("chartTitle")?.value.trim() || "Physics Experiment";
  const xLabel = el("xLabel")?.value.trim() || "X-Axis";
  const yLabel = el("yLabel")?.value.trim() || "Y-Axis";

  const points = parseDataPoints(raw);
  renderTable(points);

  if (points.length < 2) {
    if (feedback) feedback.textContent = "Enter at least 2 valid X, Y pairs.";
    return;
  }

  const reg = computeLinearRegression(points);
  if (!reg) {
    if (feedback) feedback.textContent = "X values cannot all be identical.";
    return;
  }

  if (feedback) feedback.textContent = "";
  if (el("countVal")) el("countVal").textContent = String(points.length);
  if (el("slopeVal")) el("slopeVal").textContent = reg.slope.toFixed(4);
  if (el("interceptVal")) el("interceptVal").textContent = reg.intercept.toFixed(4);
  if (el("r2Val")) el("r2Val").textContent = reg.r2.toFixed(4);
  if (el("statusText")) el("statusText").textContent = "Plotted";

  renderChart(title, xLabel, yLabel, points, reg);
}

function clearData() {
  if (el("dataInput")) el("dataInput").value = "";
  if (el("chartTitle")) el("chartTitle").value = "";
  if (el("physFeedback")) el("physFeedback").textContent = "Cleared. Pick a preset or paste X, Y pairs.";
  if (el("scaleDisplay")) el("scaleDisplay").textContent = "Waiting for data...";
  if (el("slopeVal")) el("slopeVal").textContent = "--";
  if (el("interceptVal")) el("interceptVal").textContent = "--";
  if (el("r2Val")) el("r2Val").textContent = "--";
  if (el("countVal")) el("countVal").textContent = "0";
  document.querySelector("#pointsTable tbody")?.replaceChildren();
  chartInstance?.destroy();
  chartInstance = null;
}

function exportImage() {
  const canvas = el("myChart");
  if (!canvas) return;
  const link = document.createElement("a");
  link.download = "physlab_graph.png";
  link.href = canvas.toDataURL("image/png", 1.0);
  link.click();
}

function initPhysLab() {
  el("plotBtn")?.addEventListener("click", generateGraph);
  el("resetBtn")?.addEventListener("click", clearData);
  el("exportBtn")?.addEventListener("click", exportImage);

  document.querySelectorAll(".preset-btn[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = PRESETS.get(btn.dataset.preset);
      if (!preset) return;
      document.querySelectorAll(".preset-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      if (el("chartTitle")) el("chartTitle").value = preset.title;
      if (el("xLabel")) el("xLabel").value = preset.xLabel;
      if (el("yLabel")) el("yLabel").value = preset.yLabel;
      if (el("dataInput")) el("dataInput").value = preset.data;
      generateGraph();
    });
  });

  generateGraph();

  if (typeof window.Chart !== "function") {
    el("chartJsCdn")?.addEventListener("load", generateGraph, { once: true });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPhysLab, { once: true });
} else {
  initPhysLab();
}
