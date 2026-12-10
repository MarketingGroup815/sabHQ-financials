// ============================================================================
// 7. MONTH-OVER-MONTH (OCT – FEB) ENGINE & SPUR PEGASUS EXCEL EXPORT
// ============================================================================
const MOM_MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Exact finalized Oct 2026 baseline matching Sabino_Canyon_Spur_Financial_FY2026_2027.xlsx
const LOCKED_MOM_BASELINES = {
  "2026-10": {
    period: "2026-10",
    label: "Locked Oct 2026 Baseline (FY 2026/2027 Sheet)",
    accTotals: {
      "4010": 1632746.83,
      "5010": 612906.15,
      "6010": 55120.22,
      "6020": 224289.17,
      "6040": 23000.00,
      "6050": 5066.67,
      "6110": 4157.88,
      "6210": 5000.00,
      "6220": 16457.49,
      "6230": 3054.13,
      "6240": 905.53,
      "7010": 89333.52,
      "7020": 71466.82,
      "7030": 19169.26,
      "7140": 400.00,
      "7210": 82479.00,
      "7220": 24527.10,
      "7230": 10309.12,
      "7310": 2000.00,
      "7340": 7990.38,
      "7350": 2997.45,
      "7410": 9695.89,
      "7420": 11257.00,
      "7430": 5000.00,
      "7460": 674.00,
      "7470": 7520.25,
      "7480": 10618.75,
      "7490": 447.00,
      "8010": 114292.28,
      "8110": 6093.26,
      "8510": 2721.01
    },
    netTurnover: 1632746.83,
    totalCogs: 612906.15,
    grossProfit: 1019840.68,
    totalLabour: 337051.09,
    primeCost: 949957.24,
    totalOpex: 355885.54,
    controllableProfit: 326904.05,
    totalOccupancy: 120385.54,
    ebitda: 206518.51,
    totalBelow: 2721.01,
    netProfitBeforeTax: 203797.50,
    netCashSurplus: 203797.50
  }
};

function momSafeAttr(str) {
  if (typeof escapeAttr === "function") return escapeAttr(str);
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getMomDisplayLabel(row) {
  if (!row) return "";
  if (row.type === "HEADER") {
    const clean = typeof stripCategoryCodeRange === "function"
      ? stripCategoryCodeRange(row.label)
      : String(row.label || "").replace(/\s*\(\d{4}\s*[–-]\s*\d{4}\)\s*$/g, "").trim();
    if (/^6\./.test(clean)) return "6. BELOW-THE-LINE ITEMS";
    return clean;
  }
  if (!row.code) {
    const keyLabels = {
      CONTROLLABLE_PROFIT: "CONTROLLABLE OPERATING PROFIT",
      EBITDA: "EBITDA (STORE OPERATING CASH FLOW)",
      TOTAL_BELOW: "TOTAL DEPRECIATION, AMORTISATION & INTEREST",
      NET_PROFIT: "NET PROFIT / (LOSS) BEFORE TAX (P&L)"
    };
    return keyLabels[row.key] || row.label;
  }
  return row.name;
}

function isMomExcludedSection(row) {
  if (!row) return false;
  if (typeof isNonPnlSectionRow === "function" && isNonPnlSectionRow(row)) return true;
  if (typeof isPnlExcludedSection === "function" && isPnlExcludedSection(row)) return true;
  if (row.sec === "BS" || row.type === "CASH" || row.key === "NET_CASH") return true;
  if (row.code === "EXCLUDE" || (row.code && row.code.startsWith("BS-"))) return true;
  if (row.type === "HEADER" && /BALANCE SHEET|EXCLUDED ITEMS/i.test(row.label || "")) return true;
  return false;
}

function injectMomFoodCostStyle() {
  if (document.getElementById("momFoodCostStyle")) return;
  const style = document.createElement("style");
  style.id = "momFoodCostStyle";
  style.textContent = `
    #momTableBody tr.food-cost-row td {
      background: #fdeada !important;
      color: #78350f !important;
      font-weight: 800 !important;
      border-top: 1px solid #e08a1e;
      border-bottom: 1px solid #e08a1e;
    }
  `;
  document.head.appendChild(style);
}

// Strictly Oct – Feb (cuts all months prior to October)
function getMomOctFebSlots() {
  const cycleSel = document.getElementById("momCycleSelect");
  if (cycleSel) cycleSel.style.display = "none";

  const yearVal = Number(document.getElementById("momStartYearSelect")?.value || 2026);
  const nextYear = yearVal + 1;

  return {
    startYear: yearVal,
    endYear: nextYear,
    fyLabel: `FY ${yearVal}/${nextYear} (Oct ${yearVal} – Feb ${nextYear})`,
    slots: [
      { period: `${yearVal}-10`, label: `Oct ${yearVal}`, shortLabel: `Oct ${String(yearVal).slice(-2)}` },
      { period: `${yearVal}-11`, label: `Nov ${yearVal}`, shortLabel: `Nov ${String(yearVal).slice(-2)}` },
      { period: `${yearVal}-12`, label: `Dec ${yearVal}`, shortLabel: `Dec ${String(yearVal).slice(-2)}` },
      { period: `${nextYear}-01`, label: `Jan ${nextYear}`, shortLabel: `Jan ${String(nextYear).slice(-2)}` },
      { period: `${nextYear}-02`, label: `Feb ${nextYear}`, shortLabel: `Feb ${String(nextYear).slice(-2)}` }
    ]
  };
}

function buildBaselineFin(baselineObj) {
  const accTotals = {};
  const accCounts = {};
  COA.forEach(r => {
    if (r.code) {
      const val = Number((baselineObj.accTotals && baselineObj.accTotals[r.code]) || 0);
      accTotals[r.code] = val;
      accCounts[r.code] = Math.abs(val) >= 0.005 ? 1 : 0;
    }
  });

  return {
    pilotActive: true,
    accTotals,
    accCounts,
    netTurnover: baselineObj.netTurnover,
    totalCogs: baselineObj.totalCogs,
    grossProfit: baselineObj.grossProfit,
    totalLabour: baselineObj.totalLabour,
    primeCost: baselineObj.primeCost,
    totalOpex: baselineObj.totalOpex,
    controllableProfit: baselineObj.controllableProfit,
    totalOccupancy: baselineObj.totalOccupancy,
    ebitda: baselineObj.ebitda,
    totalBelow: baselineObj.totalBelow,
    netProfitBeforeTax: baselineObj.netProfitBeforeTax,
    netCashSurplus: baselineObj.netCashSurplus
  };
}

function resolveMomColumnData(period) {
  const overrideId = momSlotOverrides && momSlotOverrides[period];
  if (overrideId) {
    if (overrideId === "__LOCKED__" && LOCKED_MOM_BASELINES[period]) {
      return {
        period,
        sourceType: "LOCKED",
        sourceLabel: LOCKED_MOM_BASELINES[period].label,
        selectedId: "__LOCKED__",
        hasData: true,
        fin: buildBaselineFin(LOCKED_MOM_BASELINES[period])
      };
    }
    if (overrideId === "__EMPTY__" || overrideId === "__NONE__") {
      return { period, sourceType: "EMPTY", sourceLabel: "Not Loaded", selectedId: "__EMPTY__", hasData: false, fin: null };
    }
    if (overrideId === "__ACTIVE__" && activeReport) {
      return {
        period,
        sourceType: "ACTIVE",
        sourceLabel: `${activeReport.name} (Active)`,
        selectedId: "__ACTIVE__",
        hasData: true,
        fin: computeFinancialsForReport(activeReport)
      };
    }
    if (savedSnapshots && savedSnapshots[overrideId]) {
      const snap = savedSnapshots[overrideId];
      const repToUse = (activeReport && activeReport.id === snap.id) ? activeReport : snap;
      return {
        period,
        sourceType: "SNAPSHOT",
        sourceLabel: repToUse.name,
        selectedId: snap.id,
        hasData: true,
        fin: computeFinancialsForReport(repToUse)
      };
    }
  }

  if (activeReport && activeReport.period === period) {
    return {
      period,
      sourceType: "ACTIVE",
      sourceLabel: `${activeReport.name} (Active)`,
      selectedId: activeReport.id || "__ACTIVE__",
      hasData: true,
      fin: computeFinancialsForReport(activeReport)
    };
  }

  const matchingSnaps = Object.values(savedSnapshots || {})
    .filter(s => s && s.period === period)
    .sort((a, b) => String(b.savedAt || "").localeCompare(String(a.savedAt || "")));
  if (matchingSnaps.length > 0) {
    const snap = matchingSnaps[0];
    return {
      period,
      sourceType: "SNAPSHOT",
      sourceLabel: snap.name,
      selectedId: snap.id,
      hasData: true,
      fin: computeFinancialsForReport(snap)
    };
  }

  if (LOCKED_MOM_BASELINES[period]) {
    return {
      period,
      sourceType: "LOCKED",
      sourceLabel: LOCKED_MOM_BASELINES[period].label,
      selectedId: "__LOCKED__",
      hasData: true,
      fin: buildBaselineFin(LOCKED_MOM_BASELINES[period])
    };
  }

  return {
    period,
    sourceType: "EMPTY",
    sourceLabel: "No Report",
    selectedId: "__EMPTY__",
    hasData: false,
    fin: null
  };
}

window.onChangeMomSlotSource = function(period, chosenId) {
  if (!momSlotOverrides) momSlotOverrides = {};
  if (!chosenId || chosenId === "__AUTO__") {
    delete momSlotOverrides[period];
  } else {
    momSlotOverrides[period] = chosenId;
  }
  if (typeof persistMomOverrides === "function") persistMomOverrides();
  renderMomTab();
};

function renderMomSlotSelectors(slots, resolvedCols) {
  const container = document.getElementById("momSlotSelectors");
  if (!container) return;

  const allSnaps = Object.values(savedSnapshots || {}).sort((a, b) =>
    String(b.period || "").localeCompare(String(a.period || ""))
  );

  container.innerHTML = slots.map((slot, idx) => {
    const col = resolvedCols[idx];
    const currentOverride = (momSlotOverrides && momSlotOverrides[slot.period]) || "__AUTO__";

    let opts = `<option value="__AUTO__" ${currentOverride === "__AUTO__" ? "selected" : ""}>Auto (${escapeHtml(col.sourceLabel)})</option>`;
    if (LOCKED_MOM_BASELINES[slot.period]) {
      opts += `<option value="__LOCKED__" ${currentOverride === "__LOCKED__" ? "selected" : ""}>${escapeHtml(LOCKED_MOM_BASELINES[slot.period].label)}</option>`;
    }
    if (activeReport) {
      opts += `<option value="__ACTIVE__" ${currentOverride === "__ACTIVE__" ? "selected" : ""}>Active: ${escapeHtml(activeReport.name)}</option>`;
    }
    allSnaps.forEach(s => {
      const pTag = s.period ? `[${s.period}] ` : "";
      opts += `<option value="${momSafeAttr(s.id)}" ${currentOverride === s.id ? "selected" : ""}>${escapeHtml(pTag + s.name)}</option>`;
    });
    opts += `<option value="__EMPTY__" ${currentOverride === "__EMPTY__" ? "selected" : ""}>-- Leave Blank --</option>`;

    const badgeCls = col.sourceType === "LOCKED"
      ? "badge-blue"
      : (col.hasData ? "badge-green" : "badge-gray");

    return `<div style="display:flex; flex-direction:column; gap:4px; min-width:185px; flex:1 1 185px; background:#f8fafc; border:1px solid var(--qb-border); border-radius:6px; padding:7px 9px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <strong style="font-size:12px; color:var(--qb-text);">${escapeHtml(slot.label)}</strong>
        <span class="badge ${badgeCls}" style="font-size:10px; padding:1px 6px;">${col.sourceType}</span>
      </div>
      <select style="font-size:11.5px; padding:4px 6px;" onchange="onChangeMomSlotSource('${momSafeAttr(slot.period)}', this.value)">
        ${opts}
      </select>
    </div>`;
  }).join("");
}

function getMomSubtotalMap(fin) {
  if (!fin) return {};
  return {
    NET_TURNOVER: fin.netTurnover || 0,
    TOTAL_COGS: fin.totalCogs || 0,
    GROSS_PROFIT: fin.grossProfit || 0,
    TOTAL_LABOUR: fin.totalLabour || 0,
    PRIME_COST: fin.primeCost || 0,
    TOTAL_OPEX: fin.totalOpex || 0,
    CONTROLLABLE_PROFIT: fin.controllableProfit || 0,
    TOTAL_OCCUPANCY: fin.totalOccupancy || 0,
    EBITDA: fin.ebitda || 0,
    TOTAL_BELOW: fin.totalBelow || 0,
    NET_PROFIT: fin.netProfitBeforeTax || 0
  };
}

// Shared Oct–Feb model consumed by onscreen table, Excel export, and PDF export
window.getMomExportModel = function() {
  const cycle = getMomOctFebSlots();
  const resolvedCols = cycle.slots.map(s => resolveMomColumnData(s.period));
  const colSubtotals = resolvedCols.map(c => getMomSubtotalMap(c.fin));
  const pilotToggled = Boolean(
    (activeReport && activeReport.pilotMode) ||
    resolvedCols.some(c => c.hasData && c.fin && c.fin.pilotActive)
  );
  return { ...cycle, resolvedCols, colSubtotals, pilotToggled };
};

function renderMomTab() {
  injectMomFoodCostStyle();
  const thead = document.getElementById("momTableHead");
  const tbody = document.getElementById("momTableBody");
  if (!thead || !tbody) return;

  const model = window.getMomExportModel();
  const { slots, resolvedCols, colSubtotals, fyLabel } = model;
  renderMomSlotSelectors(slots, resolvedCols);

  const loadedMonths = slots.filter((_, idx) => resolvedCols[idx].hasData).map(s => s.shortLabel);
  const stripEl = document.getElementById("momSummaryStrip");
  if (stripEl) {
    stripEl.textContent = loadedMonths.length
      ? `${fyLabel} — Loaded (${loadedMonths.length}/5): ${loadedMonths.join(", ")}`
      : `${fyLabel} — No months loaded yet`;
  }

  // Build sticky header (2 frozen left columns + Oct–Feb ZAR & % + FY YTD ZAR & %)
  let headHtml = `<tr>
    <th class="mom-sticky-1" style="min-width:255px;">2026 Spur USAR Account</th>
    <th class="mom-sticky-2" style="min-width:74px;">GL Code</th>`;

  slots.forEach((slot, idx) => {
    const col = resolvedCols[idx];
    const tag = col.sourceType === "LOCKED" ? " (Locked)" : (col.hasData ? "" : " (Empty)");
    headHtml += `<th class="num" style="min-width:122px;">${escapeHtml(slot.shortLabel)} ZAR${tag}</th>
      <th class="num" style="min-width:68px; color:var(--qb-text-muted);">%</th>`;
  });

  headHtml += `<th class="num" style="min-width:126px; background:#eef2ff;">FY YTD ZAR</th>
    <th class="num" style="min-width:70px; background:#eef2ff; color:var(--qb-text-muted);">YTD %</th>
  </tr>`;
  thead.innerHTML = headHtml;

  const totalColSpan = 2 + slots.length * 2 + 2;
  let bodyHtml = "";
  let pendingHeader = null;

  COA.forEach(row => {
    if (isMomExcludedSection(row)) return;

    if (row.type === "HEADER") {
      pendingHeader = row;
      return;
    }

    if (row.code) {
      const vals = resolvedCols.map(c => (c.hasData && c.fin ? Number(c.fin.accTotals[row.code] || 0) : 0));
      const allZero = vals.every(v => Math.abs(v) < 0.005);
      if (allZero) return;

      if (pendingHeader) {
        bodyHtml += `<tr class="sec-header"><td class="mom-sticky-1">${escapeHtml(getMomDisplayLabel(pendingHeader))}</td><td class="mom-sticky-2"></td><td colspan="${totalColSpan - 2}"></td></tr>`;
        pendingHeader = null;
      }

      bodyHtml += `<tr>
        <td class="mom-sticky-1" style="font-weight:600;">${escapeHtml(row.name)}</td>
        <td class="mom-sticky-2"><span class="badge badge-gray">${escapeHtml(row.code)}</span></td>`;

      let ytdVal = 0;
      let ytdRev = 0;
      resolvedCols.forEach((col, i) => {
        if (!col.hasData || !col.fin) {
          bodyHtml += `<td class="num" style="color:var(--qb-text-muted);">&mdash;</td><td class="num" style="color:var(--qb-text-muted);">&mdash;</td>`;
        } else {
          const v = vals[i];
          ytdVal += v;
          ytdRev += col.fin.netTurnover || 0;
          bodyHtml += `<td class="num">${fmtZar(v)}</td>
            <td class="num" style="color:var(--qb-text-secondary);">${fmtPct(v, col.fin.netTurnover)}</td>`;
        }
      });

      bodyHtml += `<td class="num" style="font-weight:700; background:#f8faff;">${fmtZar(ytdVal)}</td>
        <td class="num" style="color:var(--qb-text-secondary); background:#f8faff;">${fmtPct(ytdVal, ytdRev)}</td>
      </tr>`;
    } else {
      pendingHeader = null;
      const cls = row.type === "FINAL"
        ? "final-row"
        : (row.type === "KPI" ? "kpi-row" : "subtotal-row");

      bodyHtml += `<tr class="${cls}">
        <td class="mom-sticky-1">${escapeHtml(getMomDisplayLabel(row))}</td>
        <td class="mom-sticky-2">&mdash;</td>`;

      let ytdVal = 0;
      let ytdRev = 0;
      resolvedCols.forEach((col, i) => {
        if (!col.hasData || !col.fin) {
          bodyHtml += `<td class="num">&mdash;</td><td class="num">&mdash;</td>`;
        } else {
          const v = colSubtotals[i][row.key] || 0;
          ytdVal += v;
          ytdRev += col.fin.netTurnover || 0;
          bodyHtml += `<td class="num">${fmtZar(v)}</td>
            <td class="num">${fmtPct(v, col.fin.netTurnover)}</td>`;
        }
      });

      bodyHtml += `<td class="num">${fmtZar(ytdVal)}</td>
        <td class="num">${fmtPct(ytdVal, ytdRev)}</td>
      </tr>`;

      // FOOD COST (%) KPI row right below GROSS PROFIT (GP)
      if (row.key === "GROSS_PROFIT") {
        let fcHtml = `<tr class="food-cost-row">
          <td class="mom-sticky-1">FOOD COST (%)</td>
          <td class="mom-sticky-2">&mdash;</td>`;
        let ytdCogs = 0;
        let ytdTurn = 0;
        resolvedCols.forEach(col => {
          if (!col.hasData || !col.fin || !col.fin.netTurnover) {
            fcHtml += `<td class="num">&mdash;</td><td class="num">&mdash;</td>`;
          } else {
            const mCogs = col.fin.totalCogs || 0;
            const mTurn = col.fin.netTurnover || 0;
            ytdCogs += mCogs;
            ytdTurn += mTurn;
            const pctStr = ((mCogs / mTurn) * 100).toFixed(2) + "%";
            fcHtml += `<td class="num">${pctStr}</td><td class="num">${pctStr}</td>`;
          }
        });
        const ytdFcStr = ytdTurn ? ((ytdCogs / ytdTurn) * 100).toFixed(2) + "%" : "0.00%";
        fcHtml += `<td class="num">${ytdFcStr}</td><td class="num">${ytdFcStr}</td></tr>`;
        bodyHtml += fcHtml;
      }
    }
  });

  tbody.innerHTML = bodyHtml;
}

// ============================================================================
// MONTH-OVER-MONTH EXCEL (.XLSX) EXPORT — OCT TO FEB + FY YTD ONLY
// ============================================================================
function excelColLetter(zeroBasedIdx) {
  let s = "";
  let n = zeroBasedIdx;
  while (n >= 0) {
    s = String.fromCharCode((n % 26) + 65) + s;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

function exportMomWorkbook() {
  if (typeof XLSX === "undefined") {
    alert("Excel export library (xlsx-js-style) is still loading. Please try again in a moment.");
    return;
  }

  const model = window.getMomExportModel();
  const { slots, resolvedCols, colSubtotals, fyLabel, startYear, endYear } = model;

  const baseStyles = (typeof PEGASUS_XLSX_STYLES !== "undefined") ? PEGASUS_XLSX_STYLES : {};
  const S = {
    title: baseStyles.title || {
      fill: { patternType: "solid", fgColor: { rgb: "1B365D" } },
      font: { name: "Calibri", sz: 13, bold: true, color: { rgb: "FFFFFF" } },
      alignment: { horizontal: "left", vertical: "center" }
    },
    thLeft: baseStyles.thLeft || {
      fill: { patternType: "solid", fgColor: { rgb: "C8102E" } },
      font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "FFFFFF" } },
      alignment: { horizontal: "left", vertical: "center" },
      border: { bottom: { style: "medium", color: { rgb: "E08A1E" } } }
    },
    thRight: baseStyles.thRight || {
      fill: { patternType: "solid", fgColor: { rgb: "C8102E" } },
      font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "FFFFFF" } },
      alignment: { horizontal: "right", vertical: "center" },
      border: { bottom: { style: "medium", color: { rgb: "E08A1E" } } }
    },
    secHeader: baseStyles.secHeader || {
      fill: { patternType: "solid", fgColor: { rgb: "1B365D" } },
      font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "FFFFFF" } },
      alignment: { horizontal: "left", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "1B365D" } },
        bottom: { style: "thin", color: { rgb: "E08A1E" } }
      }
    },
    rowEvenLeft: baseStyles.rowEvenLeft || {
      fill: { patternType: "solid", fgColor: { rgb: "FFFFFF" } },
      font: { name: "Calibri", sz: 10, color: { rgb: "1E293B" } },
      alignment: { horizontal: "left", vertical: "center" },
      border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
    },
    rowEvenRight: baseStyles.rowEvenRight || {
      fill: { patternType: "solid", fgColor: { rgb: "FFFFFF" } },
      font: { name: "Calibri", sz: 10, color: { rgb: "1E293B" } },
      alignment: { horizontal: "right", vertical: "center" },
      border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
    },
    rowOddLeft: baseStyles.rowOddLeft || {
      fill: { patternType: "solid", fgColor: { rgb: "F8FAFC" } },
      font: { name: "Calibri", sz: 10, color: { rgb: "1E293B" } },
      alignment: { horizontal: "left", vertical: "center" },
      border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
    },
    rowOddRight: baseStyles.rowOddRight || {
      fill: { patternType: "solid", fgColor: { rgb: "F8FAFC" } },
      font: { name: "Calibri", sz: 10, color: { rgb: "1E293B" } },
      alignment: { horizontal: "right", vertical: "center" },
      border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
    },
    subtotalLeft: baseStyles.subtotalLeft || {
      fill: { patternType: "solid", fgColor: { rgb: "E6ECF5" } },
      font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "1B365D" } },
      alignment: { horizontal: "left", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "94A3B8" } },
        bottom: { style: "thin", color: { rgb: "1B365D" } }
      }
    },
    subtotalRight: baseStyles.subtotalRight || {
      fill: { patternType: "solid", fgColor: { rgb: "E6ECF5" } },
      font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "1B365D" } },
      alignment: { horizontal: "right", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "94A3B8" } },
        bottom: { style: "thin", color: { rgb: "1B365D" } }
      }
    },
    kpiLeft: baseStyles.kpiLeft || {
      fill: { patternType: "solid", fgColor: { rgb: "FEF3C7" } },
      font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "78350F" } },
      alignment: { horizontal: "left", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "E08A1E" } },
        bottom: { style: "medium", color: { rgb: "E08A1E" } }
      }
    },
    kpiRight: baseStyles.kpiRight || {
      fill: { patternType: "solid", fgColor: { rgb: "FEF3C7" } },
      font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "78350F" } },
      alignment: { horizontal: "right", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "E08A1E" } },
        bottom: { style: "medium", color: { rgb: "E08A1E" } }
      }
    },
    foodCostLeft: {
      fill: { patternType: "solid", fgColor: { rgb: "FDEADA" } },
      font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "78350F" } },
      alignment: { horizontal: "left", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "E08A1E" } },
        bottom: { style: "medium", color: { rgb: "E08A1E" } }
      }
    },
    foodCostRight: {
      fill: { patternType: "solid", fgColor: { rgb: "FDEADA" } },
      font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "78350F" } },
      alignment: { horizontal: "right", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "E08A1E" } },
        bottom: { style: "medium", color: { rgb: "E08A1E" } }
      }
    },
    finalLeft: baseStyles.finalLeft || {
      fill: { patternType: "solid", fgColor: { rgb: "C8102E" } },
      font: { name: "Calibri", sz: 11, bold: true, color: { rgb: "FFFFFF" } },
      alignment: { horizontal: "left", vertical: "center" },
      border: {
        top: { style: "medium", color: { rgb: "1B365D" } },
        bottom: { style: "double", color: { rgb: "1B365D" } }
      }
    },
    finalRight: baseStyles.finalRight || {
      fill: { patternType: "solid", fgColor: { rgb: "C8102E" } },
      font: { name: "Calibri", sz: 11, bold: true, color: { rgb: "FFFFFF" } },
      alignment: { horizontal: "right", vertical: "center" },
      border: {
        top: { style: "medium", color: { rgb: "1B365D" } },
        bottom: { style: "double", color: { rgb: "1B365D" } }
      }
    }
  };

  // Columns: Account / Category | Oct | Nov | Dec | Jan | Feb | FY YTD
  const totalColsCount = 1 + slots.length + 1;
  const allColLetters = [];
  for (let c = 0; c < totalColsCount; c++) allColLetters.push(excelColLetter(c));

  const firstMonthCol = excelColLetter(1);
  const lastMonthCol = excelColLetter(slots.length);
  const ytdCol = excelColLetter(totalColsCount - 1);

  const titleRow = [`Sabino Canyon Spur - Month-over-Month Income Statement (${fyLabel})`];
  while (titleRow.length < totalColsCount) titleRow.push("");

  const spacerRow = new Array(totalColsCount).fill("");
  const headerRow = ["Account / Category", ...slots.map(s => s.shortLabel), "FY YTD"];

  const aoa = [titleRow, spacerRow, headerRow];
  const exportRowsMeta = [];
  const rowIndexMap = {};
  const secRowBounds = {};
  let rNum = 4;
  let pendingHeaderRow = null;

  COA.forEach(row => {
    if (isMomExcludedSection(row)) return;

    if (row.type === "HEADER") {
      pendingHeaderRow = row;
      return;
    }

    if (row.code) {
      const anyNonZero = resolvedCols.some(c => c.hasData && c.fin && Math.abs(c.fin.accTotals[row.code] || 0) >= 0.005);
      if (!anyNonZero) return;

      if (pendingHeaderRow) {
        const cleanCat = getMomDisplayLabel(pendingHeaderRow);
        const hArr = [cleanCat];
        while (hArr.length < totalColsCount) hArr.push("");
        aoa.push(hArr);
        rowIndexMap[pendingHeaderRow.label] = rNum;
        exportRowsMeta.push({ row: pendingHeaderRow, rNum, kind: "HEADER" });
        rNum++;
        pendingHeaderRow = null;
      }

      rowIndexMap[row.code] = rNum;
      if (!secRowBounds[row.sec]) secRowBounds[row.sec] = { first: rNum, last: rNum };
      secRowBounds[row.sec].last = rNum;

      const rArr = [row.name];
      while (rArr.length < totalColsCount) rArr.push(0);
      aoa.push(rArr);
      exportRowsMeta.push({ row, rNum, kind: "DETAIL" });
      rNum++;
    } else if (row.key) {
      pendingHeaderRow = null;
      rowIndexMap[row.key] = rNum;
      const rArr = [getMomDisplayLabel(row)];
      while (rArr.length < totalColsCount) rArr.push(0);
      aoa.push(rArr);
      const kind = row.type === "FINAL" ? "FINAL" : (row.type === "KPI" ? "KPI" : "SUB");
      exportRowsMeta.push({ row, rNum, kind });
      rNum++;

      if (row.key === "GROSS_PROFIT") {
        rowIndexMap["FOOD_COST_PCT"] = rNum;
        const fcArr = ["FOOD COST (%)"];
        while (fcArr.length < totalColsCount) fcArr.push(0);
        aoa.push(fcArr);
        exportRowsMeta.push({ row: { key: "FOOD_COST_PCT", label: "FOOD COST (%)" }, rNum, kind: "FOOD_COST_PCT" });
        rNum++;
      }
    }
  });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: totalColsCount - 1 } }];

  allColLetters.forEach((colL, cIdx) => {
    const tAddr = `${colL}1`;
    if (!ws[tAddr]) ws[tAddr] = { t: "s", v: "" };
    ws[tAddr].s = S.title;

    const hAddr = `${colL}3`;
    if (!ws[hAddr]) ws[hAddr] = { t: "s", v: "" };
    ws[hAddr].s = cIdx === 0 ? S.thLeft : S.thRight;
  });

  const rowHeights = [{ hpt: 28 }, { hpt: 10 }, { hpt: 24 }];
  let detailStripe = 0;

  exportRowsMeta.forEach(({ row, rNum: r, kind }) => {
    if (kind === "HEADER") {
      allColLetters.forEach(colL => {
        const addr = `${colL}${r}`;
        if (!ws[addr]) ws[addr] = { t: "s", v: "" };
        ws[addr].s = S.secHeader;
      });
      rowHeights.push({ hpt: 22 });
      detailStripe = 0;
      return;
    }

    if (kind === "DETAIL") {
      const isEven = detailStripe++ % 2 === 0;
      const stL = isEven ? S.rowEvenLeft : S.rowOddLeft;
      const stR = isEven ? S.rowEvenRight : S.rowOddRight;
      ws[`A${r}`].s = stL;

      let ytdSum = 0;
      resolvedCols.forEach((col, mIdx) => {
        const colL = excelColLetter(1 + mIdx);
        const val = (col.hasData && col.fin) ? Number((col.fin.accTotals[row.code] || 0).toFixed(2)) : 0;
        ytdSum += val;

        if (row.code === "8010" && col.hasData && col.fin && col.fin.pilotActive && secRowBounds["REV"]) {
          const revFirstRow = secRowBounds["REV"].first;
          ws[`${colL}${r}`] = {
            t: "n",
            f: `SUM(${colL}${revFirstRow})*0.07`,
            v: val,
            z: '"R "#,##0.00',
            s: stR
          };
        } else {
          ws[`${colL}${r}`] = { t: "n", v: val, z: '"R "#,##0.00', s: stR };
        }
      });

      ws[`${ytdCol}${r}`] = {
        t: "n",
        f: `SUM(${firstMonthCol}${r}:${lastMonthCol}${r})`,
        v: Number(ytdSum.toFixed(2)),
        z: '"R "#,##0.00',
        s: stR
      };
      rowHeights.push({ hpt: 19 });
      return;
    }

    if (kind === "FOOD_COST_PCT") {
      ws[`A${r}`].s = S.foodCostLeft;
      const revRow = rowIndexMap["NET_TURNOVER"];
      const cogsRow = rowIndexMap["TOTAL_COGS"];
      let ytdCogs = 0;
      let ytdTurn = 0;

      resolvedCols.forEach((col, mIdx) => {
        const colL = excelColLetter(1 + mIdx);
        const mCogs = (col.hasData && col.fin) ? Number(col.fin.totalCogs || 0) : 0;
        const mTurn = (col.hasData && col.fin) ? Number(col.fin.netTurnover || 0) : 0;
        ytdCogs += mCogs;
        ytdTurn += mTurn;
        const ratio = mTurn > 0 ? mCogs / mTurn : 0;
        ws[`${colL}${r}`] = {
          t: "n",
          f: `IFERROR(${colL}${cogsRow}/${colL}${revRow},0)`,
          v: ratio,
          z: "0.00%",
          s: S.foodCostRight
        };
      });

      ws[`${ytdCol}${r}`] = {
        t: "n",
        f: `IFERROR(${ytdCol}${cogsRow}/${ytdCol}${revRow},0)`,
        v: ytdTurn > 0 ? ytdCogs / ytdTurn : 0,
        z: "0.00%",
        s: S.foodCostRight
      };
      rowHeights.push({ hpt: 21 });
      return;
    }

    const stL = kind === "FINAL" ? S.finalLeft : (kind === "KPI" ? S.kpiLeft : S.subtotalLeft);
    const stR = kind === "FINAL" ? S.finalRight : (kind === "KPI" ? S.kpiRight : S.subtotalRight);
    ws[`A${r}`].s = stL;

    let ytdVal = 0;
    resolvedCols.forEach((col, mIdx) => {
      const colL = excelColLetter(1 + mIdx);
      const numVal = (col.hasData && col.fin) ? Number((colSubtotals[mIdx][row.key] || 0).toFixed(2)) : 0;
      ytdVal += numVal;

      let formulaStr = null;
      if (row.sec) {
        const b = secRowBounds[row.sec];
        if (b) formulaStr = `SUM(${colL}${b.first}:${colL}${b.last})`;
      } else if (row.key === "GROSS_PROFIT") {
        formulaStr = `${colL}${rowIndexMap["NET_TURNOVER"]}-${colL}${rowIndexMap["TOTAL_COGS"]}`;
      } else if (row.key === "PRIME_COST") {
        formulaStr = `${colL}${rowIndexMap["TOTAL_COGS"]}+${colL}${rowIndexMap["TOTAL_LABOUR"]}`;
      } else if (row.key === "CONTROLLABLE_PROFIT") {
        formulaStr = `${colL}${rowIndexMap["GROSS_PROFIT"]}-${colL}${rowIndexMap["TOTAL_LABOUR"]}-${colL}${rowIndexMap["TOTAL_OPEX"]}`;
      } else if (row.key === "EBITDA") {
        formulaStr = `${colL}${rowIndexMap["CONTROLLABLE_PROFIT"]}-${colL}${rowIndexMap["TOTAL_OCCUPANCY"]}`;
      } else if (row.key === "NET_PROFIT") {
        formulaStr = `${colL}${rowIndexMap["EBITDA"]}-${colL}${rowIndexMap["TOTAL_BELOW"]}`;
      }

      if (formulaStr) {
        ws[`${colL}${r}`] = { t: "n", f: formulaStr, v: numVal, z: '"R "#,##0.00', s: stR };
      } else {
        ws[`${colL}${r}`] = { t: "n", v: numVal, z: '"R "#,##0.00', s: stR };
      }
    });

    ws[`${ytdCol}${r}`] = {
      t: "n",
      f: `SUM(${firstMonthCol}${r}:${lastMonthCol}${r})`,
      v: Number(ytdVal.toFixed(2)),
      z: '"R "#,##0.00',
      s: stR
    };
    rowHeights.push({ hpt: kind === "FINAL" ? 24 : 21 });
  });

  ws["!rows"] = rowHeights;
  const colWidths = [{ wch: 49 }];
  for (let i = 0; i < slots.length; i++) colWidths.push({ wch: 16 });
  colWidths.push({ wch: 18 });
  ws["!cols"] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Month_over_Month_PnL");
  const outName = `Sabino_Canyon_Spur_Financial_FY${startYear}_${endYear}.xlsx`;
  XLSX.writeFile(wb, outName);
  showToast(`Exported Spur MoM Excel Workbook: ${outName}`);
}

// Keep MoM view automatically synced whenever tab is opened or a month is saved
document.addEventListener("click", (e) => {
  if (e.target && (e.target.closest('[data-tab="tab-mom"]') || e.target.id === "btnSaveSnapshot")) {
    setTimeout(() => {
      if (typeof renderMomTab === "function") renderMomTab();
    }, 30);
  }
});
