const formatINR = (num) => "₹" + Math.round(num).toLocaleString("en-IN");
let scheduleData = [];
let foirCap = 60; // Synced with default active Home preset

function formatIndianUnits(amount) {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Crores`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} Lakhs`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(2)} Thousand`;
  return formatINR(amount);
}

// Product Preset Switching (Home / Personal / LAP)
document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const rate = btn.dataset.rate;
    const tenure = btn.dataset.tenure;
    foirCap = parseInt(btn.dataset.cap, 10);

    document.getElementById("rate").value = rate;
    document.getElementById("rate-range").value = rate;
    document.getElementById("tenure").value = tenure;
    document.getElementById("tenure-range").value = tenure;
    document.getElementById("cap-display").textContent = `${foirCap}%`;

    calculateLoan();
  });
});

// Sync Number Inputs & Range Sliders with Safe Bounds
const fieldIds = ["income", "existing-emi", "principal", "rate", "tenure"];
fieldIds.forEach((id) => {
  const numInput = document.getElementById(id);
  const rangeInput = document.getElementById(`${id}-range`);

  numInput.addEventListener("input", () => {
    const val = parseFloat(numInput.value);
    if (!isNaN(val)) {
      rangeInput.value = Math.min(Math.max(val, parseFloat(rangeInput.min)), parseFloat(rangeInput.max));
    }
    calculateLoan();
  });

  // Clamp out-of-range values when user finishes typing
  numInput.addEventListener("blur", () => {
    const min = parseFloat(numInput.min);
    const max = parseFloat(numInput.max);
    let val = parseFloat(numInput.value);
    if (isNaN(val) || val < min) val = min;
    if (val > max) val = max;
    numInput.value = val;
    rangeInput.value = val;
    calculateLoan();
  });

  rangeInput.addEventListener("input", () => {
    numInput.value = rangeInput.value;
    calculateLoan();
  });
});

function calculateLoan() {
  const income = Math.max(0, parseFloat(document.getElementById("income").value) || 0);
  const existingEmi = Math.max(0, parseFloat(document.getElementById("existing-emi").value) || 0);
  const P = Math.max(0, parseFloat(document.getElementById("principal").value) || 0);
  const annualRate = Math.max(0, parseFloat(document.getElementById("rate").value) || 0);
  const years = Math.min(30, Math.max(1, parseInt(document.getElementById("tenure").value, 10) || 1));

  // Update Indian unit hints
  document.getElementById("income-hint").textContent = formatIndianUnits(income);
  document.getElementById("existing-hint").textContent = formatIndianUnits(existingEmi);
  document.getElementById("principal-hint").textContent = formatIndianUnits(P);

  const r = annualRate / 12 / 100;
  const n = years * 12;

  const emi = r > 0 ? (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : P / n;
  const totalPayable = emi * n;
  const totalInterest = Math.max(0, totalPayable - P);
  const foir = income > 0 ? ((existingEmi + emi) / income) * 100 : 0;
  const maxSafeEmi = Math.max(0, income * (foirCap / 100) - existingEmi);

  document.getElementById("emi-out").textContent = formatINR(emi);
  document.getElementById("interest-out").textContent = formatINR(totalInterest);
  document.getElementById("total-out").textContent = formatINR(totalPayable);
  document.getElementById("max-emi-out").textContent = formatINR(maxSafeEmi);
  document.getElementById("foir-out").textContent = foir.toFixed(1) + "%";

  const principalPct = totalPayable > 0 ? (P / totalPayable) * 100 : 100;
  const interestPct = 100 - principalPct;
  document.getElementById("principal-share").textContent = principalPct.toFixed(1) + "%";
  document.getElementById("interest-share").textContent = interestPct.toFixed(1) + "%";
  document.getElementById("bar-principal").style.width = `${principalPct}%`;
  document.getElementById("bar-interest").style.width = `${interestPct}%`;

  updateRiskMeter(foir);
  renderSchedule(P, r, emi, years);
}

function updateRiskMeter(foir) {
  const badge = document.getElementById("status-badge");
  const fill = document.getElementById("foir-fill");
  badge.className = "status-pill";
  fill.style.width = `${Math.min(foir, 100)}%`;

  const comfortableLimit = foirCap - 5;

  if (foir <= comfortableLimit) {
    badge.classList.add("low-risk");
    fill.style.background = "#0f5132";
    badge.textContent = `Within standard norms (≤ ${comfortableLimit}%) — Eligible for sanction`;
  } else if (foir <= foirCap) {
    badge.classList.add("med-risk");
    fill.style.background = "#d97706";
    badge.textContent = `Borderline (${comfortableLimit}%–${foirCap}%) — Credit manager sign-off required`;
  } else {
    badge.classList.add("high-risk");
    fill.style.background = "#dc2626";
    badge.textContent = `Policy breach (> ${foirCap}% cap) — Reduce amount or extend tenure`;
  }
}

function renderSchedule(principal, monthlyRate, emi, years) {
  const tbody = document.getElementById("schedule-body");
  tbody.innerHTML = "";
  scheduleData = [];
  let balance = principal;
  let milestoneMarked = false;

  for (let yr = 1; yr <= years; yr++) {
    const opening = balance;
    let yearlyPrincipal = 0;
    let yearlyInterest = 0;

    for (let m = 1; m <= 12; m++) {
      const interestForMonth = balance * monthlyRate;
      const principalForMonth = emi - interestForMonth;
      yearlyInterest += interestForMonth;
      yearlyPrincipal += principalForMonth;
      balance = Math.max(0, balance - principalForMonth);
    }

    const paidPct = principal > 0 ? ((principal - balance) / principal) * 100 : 100;
    scheduleData.push({ yr, opening, yearlyPrincipal, yearlyInterest, balance, paidPct });

    let rowClass = "";
    if (!milestoneMarked && paidPct >= 50) {
      rowClass = 'class="milestone-row"';
      milestoneMarked = true;
    }

    tbody.insertAdjacentHTML(
      "beforeend",
      `<tr ${rowClass}>
        <td>Year ${yr}</td>
        <td>${formatINR(opening)}</td>
        <td>${formatINR(yearlyPrincipal)}</td>
        <td>${formatINR(yearlyInterest)}</td>
        <td>${formatINR(balance)}</td>
        <td>${paidPct.toFixed(1)}%</td>
      </tr>`
    );
  }
}

document.getElementById("export-btn").addEventListener("click", () => {
  const headers = ["Year,Opening Balance,Principal Paid,Interest Paid,Closing Balance,Repaid (%)"];
  const rows = scheduleData.map((r) =>
    [
      `Year ${r.yr}`,
      Math.round(r.opening),
      Math.round(r.yearlyPrincipal),
      Math.round(r.yearlyInterest),
      Math.round(r.balance),
      r.paidPct.toFixed(1) + "%"
    ].join(",")
  );

  const blob = new Blob([headers.concat(rows).join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "foir_amortization_schedule.csv";
  a.click();
  URL.revokeObjectURL(url);
});

// Initialize using whichever preset tab is marked active in HTML
const activePreset = document.querySelector(".preset-btn.active");
if (activePreset) {
  activePreset.click();
} else {
  calculateLoan();
}