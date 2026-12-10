// ============================================================================
// 7. MONTH-OVER-MONTH (FY MAR – FEB) ENGINE & SPUR PEGASUS EXCEL EXPORT
// ============================================================================
const MOM_MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let selectedMomSlotYm = "";

// Exact finalized Oct 2026 baseline matching Sabino_Canyon_Spur_Financial_FY2026_2027.xlsx
const LOCKED_MOM_BASELINES = {
  "2026-10": {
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

function injectMomStickyStyles() {
  if (document.getElementById("momStickyFreezeStyles")) return;
  const style = document.createElement("style");
  style.id = "momStickyFreezeStyles";
  style.textContent = `
    #momTableHead th:first-child {
      position: sticky !important;
      left: 0 !important;
      z-index: 5 !important;
      background: #f1f5f9 !important;
      box-shadow: 2px 0 6px -2px rgba(15, 23, 42, 0.16);
    }
    #momTableBody td:first-child {
      position: sticky !important;
      left: 0 !important;
      z-index: 3 !important;
      background: #ffffff !important;
      box-shadow: 2px 0 6px -2px rgba(15, 23, 42, 0.12);
    }
    #momTableBody tr:nth-child(even) td:first-child {
      background: #f8fafc !important;
    }
    #momTableBody tr.subtotal-row td:first-child {
      background: #eef2f6 !important;
    }
    #momTableBody tr.kpi-row td:first-child {
      background: #fef3c7 !important;
    }
    #momTableBody tr.food-cost-row td,
    #momTableBody tr.food-cost-row td:first-child {
      background: #fdeada !important;
      color: #78350f !important;
      font-weight: 800 !important;
    }
    #momTableBody tr.final-row td:first-child {
      background: #dcfce7 !important;
    }
    #momTableBody tr.sec-header td {
      background: #e2e8f0 !important;
    }
    #momTableBody tr.sec-header td .mom-sticky-sec-label {
      position: sticky;
      left: 12px;
      display: inline-block;
      z-index: 3;
    }
  `;
  document.head.appendChild(style);
}

function buildBaselineFin(ym) {
  const b = LOCKED_MOM_BASELINES[ym];
  if (!b) return null;
  const accTotals = {};
  COA.forEach(row => {
    if (row.code) accTotals[row.code] = Number(b.accTotals[row.code] || 0);
  });
  return {
    pilotActive: true,
    accTotals,
    netTurnover: b.netTurnover,
    totalCogs: b.totalCogs,
    grossProfit: b.grossProfit,
    totalLabour: b.totalLabour,
    primeCost: b.primeCost,
    totalOpex: b.totalOpex,
    controllableProfit: b.controllableProfit,
    totalOccupancy: b.totalOccupancy,
    ebitda: b.ebitda,
    totalBelow: b.totalBelow,
    netProfitBeforeTax: b.netProfitBeforeTax,
    netCashSurplus: b.netCashSurplus
  };
}

function formatShortYm(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || "";
  const [yyyy, mm] = ym.split("-");
  const mIdx = Number(mm) - 1;
  return `${MOM_MONTH_NAMES[mIdx] || mm} ${yyyy.slice(2)}`;
}
window.formatYmShort = formatShortYm;

function getFyStartYearForYm(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) {
    const now = new Date();
    return now.getMonth() >= 2 ? now.getFullYear() : now.getFullYear() - 1;
  }
  const [yyyy, mm] = ym.split("-").map(Number);
  return mm >= 3 ? yyyy : yyyy - 1;
}

function buildFyDefinition(startYear) {
  const months = [];
  for (let i = 0; i < 12; i++) {
    const m = ((2 + i) % 12) + 1;
    const y = startYear + (2 + i >= 12 ? 1 : 0);
    months.push(`${y}-${String(m).padStart(2, "0")}`);
  }
  return {
    startYear,
    value: String(startYear),
    label: `FY ${startYear}/${startYear + 1} (Mar ${startYear} – Feb ${startYear + 1})`,
    months
  };
}

function ensureMomFyOptions() {
  const sel = document.getElementById("momFySelect");
  const years = new Set();
  if (activeReport && activeReport.period) years.add(getFyStartYearForYm(activeReport.period));
  Object.values(savedSnapshots || {}).forEach(s => {
    if (s && s.period) years.add(getFyStartYearForYm(s.period));
  });
  Object.keys(momSlotOverrides || {}).forEach(ym => {
    years.add(getFyStartYearForYm(ym));
  });
  Object.keys(LOCKED_MOM_BASELINES).forEach(ym => {
    years.add(getFyStartYearForYm(ym));
  });
  if (years.size === 0) years.add(getFyStartYearForYm(""));

  const sortedYears = Array.from(years).sort((a, b) => b - a);
  const currentVal = sel ? sel.value : "";

  if (sel) {
    sel.innerHTML = sortedYears
      .map(y => {
        const def = buildFyDefinition(y);
        return `<option value="${def.value}">${escapeHtml(def.label)}</option>`;
      })
      .join("");
    if (currentVal && sortedYears.includes(Number(currentVal))) {
      sel.value = currentVal;
    } else if (activeReport && activeReport.period) {
      sel.value = String(getFyStartYearForYm(activeReport.period));
    }
  }

  const chosenYear = sel && sel.value ? Number(sel.value) : sortedYears[0];
  return buildFyDefinition(chosenYear);
}

function computeFinForSpecificReport(rep) {
  if (!rep) return null;
  if (typeof computeFinancialsForReport === "function") {
    return computeFinancialsForReport(rep);
  }
  const prevReport = activeReport;
  try {
    activeReport = rep;
    return computeFinancials();
  } finally {
    activeReport = prevReport;
  }
}

function buildMomColumns(fyDef) {
  const monthFins = {};
  const snapList = Object.values(savedSnapshots || {});

  fyDef.months.forEach(ym => {
    let chosenRep = null;
    let sourceLabel = "";
    const overrideId = (momSlotOverrides || {})[ym];

    if (overrideId === "__NONE__") {
      chosenRep = null;
    } else if (overrideId === "__ACTIVE__" && activeReport) {
      chosenRep = activeReport;
      sourceLabel = activeReport.name;
    } else if (overrideId && savedSnapshots[overrideId]) {
      chosenRep = savedSnapshots[overrideId];
      sourceLabel = chosenRep.name;
    } else if (LOCKED_MOM_BASELINES[ym]) {
      const baseFin = buildBaselineFin(ym);
      if (baseFin) {
        monthFins[ym] = {
          report: null,
          fin: baseFin,
          sourceLabel: LOCKED_MOM_BASELINES[ym].label
        };
      }
      return;
    } else if (activeReport && activeReport.period === ym) {
      chosenRep = activeReport;
      sourceLabel = activeReport.name;
    } else {
      const match = snapList.find(s => s && s.period === ym);
      if (match) {
        chosenRep = match;
        sourceLabel = match.name;
      }
    }

    if (chosenRep) {
      const sanitized = sanitizeReport(JSON.parse(JSON.stringify(chosenRep)));
      const fin = computeFinForSpecificReport(sanitized);
      if (fin) {
        monthFins[ym] = { report: sanitized, fin, sourceLabel };
      }
    }
  });

  const cols = [];
  fyDef.months.forEach((ym, idx) => {
    cols.push({
      type: "MONTH",
      ym,
      label: formatShortYm(ym),
      entry: monthFins[ym] || null
    });
    if (idx > 0) {
      const prevYm = fyDef.months[idx - 1];
      cols.push({
        type: "VAR",
        label: `${formatShortYm(ym)} vs ${formatShortYm(prevYm)}`,
        currEntry: monthFins[ym] || null,
        prevEntry: monthFins[prevYm] || null
      });
    }
  });

  return { cols, monthFins };
}

function getMetricValueFromFin(fin, row) {
  if (!fin || !row) return 0;
  if (row.code) return Number(fin.accTotals[row.code] || 0);
  const map = {
    NET_TURNOVER: fin.netTurnover,
    TOTAL_COGS: fin.totalCogs,
    GROSS_PROFIT: fin.grossProfit,
    TOTAL_LABOUR: fin.totalLabour,
    PRIME_COST: fin.primeCost,
    TOTAL_OPEX: fin.totalOpex,
    CONTROLLABLE_PROFIT: fin.controllableProfit,
    TOTAL_OCCUPANCY: fin.totalOccupancy,
    EBITDA: fin.ebitda,
    TOTAL_BELOW: fin.totalBelow,
    NET_PROFIT: fin.netProfitBeforeTax,
    NET_CASH: fin.netCashSurplus
  };
  return Number(map[row.key] || 0);
}

function isMomExcludedSection(row) {
  if (!row) return false;
  if (typeof isNonPnlSectionRow === "function" && isNonPnlSectionRow(row)) return true;
  if (row.sec === "BS" || row.type === "CASH" || row.key === "NET_CASH") return true;
  if (row.code === "EXCLUDE" || (row.code && row.code.startsWith("BS-"))) return true;
  if (row.type === "HEADER" && /BALANCE SHEET|EXCLUDED ITEMS/i.test(row.label || "")) return true;
  return false;
}

function ensureMomSlotsContainer() {
  let slotContainer = document.getElementById("momSlotsGrid") || document.getElementById("momSlotAssignment");
  if (!slotContainer) {
    const momPanel = document.getElementById("tab-mom");
    const tableWrap = momPanel ? momPanel.querySelector(".table-wrap") : null;
    if (tableWrap && tableWrap.parentNode) {
      slotContainer = document.createElement("div");
      slotContainer.id = "momSlotsGrid";
      tableWrap.parentNode.insertBefore(slotContainer, tableWrap);
    }
  }
  return slotContainer;
}

function renderMomTab() {
  injectMomStickyStyles();
  const fyDef = ensureMomFyOptions();
  const { cols, monthFins } = buildMomColumns(fyDef);
  const detailMode = (document.getElementById("momDetailSelect") || {}).value || "DETAILED";
  const showPct = Boolean((document.getElementById("chkMomShowPct") || {}).checked);

  const slotContainer = ensureMomSlotsContainer();
  if (slotContainer) {
    slotContainer.style.display = "flex";
    slotContainer.style.flexWrap = "wrap";
    slotContainer.style.alignItems = "center";
    slotContainer.style.gap = "10px";
    slotContainer.style.background = "#f8fafc";
    slotContainer.style.border = "1px solid #d4d7dc";
    slotContainer.style.borderRadius = "6px";
    slotContainer.style.padding = "8px 12px";
    slotContainer.style.marginBottom = "12px";

    if (!selectedMomSlotYm || !fyDef.months.includes(selectedMomSlotYm)) {
      if (activeReport && activeReport.period && fyDef.months.includes(activeReport.period)) {
        selectedMomSlotYm = activeReport.period;
      } else {
        const loadedList = fyDef.months.filter(m => Boolean(monthFins[m]));
        selectedMomSlotYm = loadedList.length ? loadedList[loadedList.length - 1] : fyDef.months[0];
      }
    }

    const monthOpts = fyDef.months.map(ym => {
      const statusText = monthFins[ym] ? "Loaded" : "Empty";
      return `<option value="${ym}" ${ym === selectedMomSlotYm ? "selected" : ""}>${escapeHtml(formatShortYm(ym))} (${statusText})</option>`;
    }).join("");

    const activeEntry = monthFins[selectedMomSlotYm];
    const curOverride = (momSlotOverrides || {})[selectedMomSlotYm] || "";
    const snapOptions = Object.values(savedSnapshots || {});

    let reportOpts = `<option value="">Auto-Match (${activeEntry ? escapeHtml(activeEntry.sourceLabel) : "Empty"})</option>`;
    if (activeReport) {
      reportOpts += `<option value="__ACTIVE__" ${curOverride === "__ACTIVE__" ? "selected" : ""}>Active: ${escapeHtml(activeReport.name)}</option>`;
    }
    snapOptions.forEach(s => {
      reportOpts += `<option value="${escapeHtml(s.id)}" ${curOverride === s.id ? "selected" : ""}>${escapeHtml(s.name)}</option>`;
    });
    reportOpts += `<option value="__NONE__" ${curOverride === "__NONE__" ? "selected" : ""}>— Leave Empty —</option>`;

    const loadedMonths = fyDef.months.filter(m => Boolean(monthFins[m])).map(formatShortYm);
    const loadedSummary = loadedMonths.length
      ? `Loaded (${loadedMonths.length}/12): ${loadedMonths.join(", ")}`
      : "Loaded (0/12): None";

    slotContainer.innerHTML = `
      <span style="font-size:11.5px; font-weight:700; color:var(--qb-text-muted); text-transform:uppercase; letter-spacing:0.4px;">Month Slot:</span>
      <select id="momSlotMonthSelect" style="font-size:12px; padding:4px 8px; min-width:155px;">${monthOpts}</select>
      <span style="font-size:11.5px; font-weight:700; color:var(--qb-text-muted); text-transform:uppercase; letter-spacing:0.4px;">Assigned Report:</span>
      <select id="momSlotReportSelect" style="font-size:12px; padding:4px 8px; min-width:240px; max-width:340px;">${reportOpts}</select>
      <span class="badge ${loadedMonths.length ? "badge-green" : "badge-gray"}" style="margin-left:auto; font-size:11px; padding:3px 9px;">${escapeHtml(loadedSummary)}</span>
    `;

    const monthSel = document.getElementById("momSlotMonthSelect");
    const reportSel = document.getElementById("momSlotReportSelect");

    if (monthSel) {
      monthSel.addEventListener("change", (e) => {
        selectedMomSlotYm = e.target.value;
        renderMomTab();
      });
    }
    if (reportSel) {
      reportSel.addEventListener("change", (e) => {
        const val = e.target.value;
        if (!val) delete momSlotOverrides[selectedMomSlotYm];
        else momSlotOverrides[selectedMomSlotYm] = val;
        if (typeof persistMomOverrides === "function") persistMomOverrides();
        renderMomTab();
      });
    }
  }

  const thead = document.getElementById("momTableHead");
  const tbody = document.getElementById("momTableBody");
  if (!thead || !tbody) return;

  let thHtml = `<tr><th style="min-width:270px; max-width:270px;">2026 Spur Account / Category</th>`;
  cols.forEach(c => {
    thHtml += `<th class="num">${escapeHtml(c.label)}</th>`;
  });
  thHtml += `<th class="num">FY YTD</th></tr>`;
  thead.innerHTML = thHtml;

  let tbHtml = "";
  let pendingHeader = null;

  COA.forEach(row => {
    if (isMomExcludedSection(row)) return;

    if (row.type === "HEADER") {
      pendingHeader = detailMode === "SUMMARY" ? null : row;
      return;
    }

    if (row.code) {
      if (detailMode === "SUMMARY") return;

      const anyNonZero = fyDef.months.some(ym => {
        const e = monthFins[ym];
        return e && Math.abs(e.fin.accTotals[row.code] || 0) >= 0.005;
      });
      if (!anyNonZero) return;

      if (pendingHeader) {
        tbHtml += `<tr class="sec-header"><td colspan="${cols.length + 2}"><span class="mom-sticky-sec-label">${escapeHtml(getMomDisplayLabel(pendingHeader))}</span></td></tr>`;
        pendingHeader = null;
      }
    } else {
      pendingHeader = null;
    }

    const rowCls = row.type === "FINAL"
      ? "final-row"
      : (row.type === "KPI" ? "kpi-row" : (row.type === "SUBTOTAL" ? "subtotal-row" : ""));

    const labelHtml = row.code
      ? `<span class="badge badge-gray" style="margin-right:6px;">${escapeHtml(row.code)}</span> <span style="font-weight:600;">${escapeHtml(row.name)}</span>`
      : escapeHtml(getMomDisplayLabel(row));

    let rHtml = `<tr class="${rowCls}"><td style="min-width:270px; max-width:270px;">${labelHtml}</td>`;
    let ytd = 0;
    let ytdRev = 0;

    cols.forEach(col => {
      if (col.type === "MONTH") {
        if (!col.entry) {
          rHtml += `<td class="num" style="color:var(--qb-text-muted);">&mdash;</td>`;
        } else {
          const val = getMetricValueFromFin(col.entry.fin, row);
          ytd += val;
          ytdRev += col.entry.fin.netTurnover || 0;
          const pctSub = showPct && col.entry.fin.netTurnover
            ? `<div style="font-size:10.5px; color:var(--qb-text-muted);">${fmtPct(val, col.entry.fin.netTurnover)}</div>`
            : "";
          rHtml += `<td class="num">${fmtZar(val)}${pctSub}</td>`;
        }
      } else {
        if (!col.currEntry || !col.prevEntry) {
          rHtml += `<td class="num" style="color:var(--qb-text-muted);">&mdash;</td>`;
        } else {
          const diff = getMetricValueFromFin(col.currEntry.fin, row) - getMetricValueFromFin(col.prevEntry.fin, row);
          const sign = diff > 0.004 ? "+" : "";
          rHtml += `<td class="num">${sign}${fmtZar(diff)}</td>`;
        }
      }
    });

    const ytdPctSub = showPct && ytdRev
      ? `<div style="font-size:10.5px; color:var(--qb-text-muted);">${fmtPct(ytd, ytdRev)}</div>`
      : "";
    rHtml += `<td class="num"><strong>${fmtZar(ytd)}</strong>${ytdPctSub}</td></tr>`;
    tbHtml += rHtml;

    // Insert FOOD COST (%) row immediately below GROSS PROFIT (GP)
    if (row.key === "GROSS_PROFIT") {
      let fcHtml = `<tr class="food-cost-row"><td style="min-width:270px; max-width:270px;">FOOD COST (%)</td>`;
      let ytdCogs = 0;
      let ytdTurn = 0;
      cols.forEach(col => {
        if (col.type === "MONTH") {
          if (!col.entry || !col.entry.fin.netTurnover) {
            fcHtml += `<td class="num" style="color:#92400e;">&mdash;</td>`;
          } else {
            const mCogs = col.entry.fin.totalCogs || 0;
            const mTurn = col.entry.fin.netTurnover || 0;
            ytdCogs += mCogs;
            ytdTurn += mTurn;
            const pct = ((mCogs / mTurn) * 100).toFixed(2) + "%";
            fcHtml += `<td class="num">${pct}</td>`;
          }
        } else {
          if (!col.currEntry || !col.prevEntry || !col.currEntry.fin.netTurnover || !col.prevEntry.fin.netTurnover) {
            fcHtml += `<td class="num" style="color:#92400e;">&mdash;</td>`;
          } else {
            const currPct = (col.currEntry.fin.totalCogs / col.currEntry.fin.netTurnover) * 100;
            const prevPct = (col.prevEntry.fin.totalCogs / col.prevEntry.fin.netTurnover) * 100;
            const diffPct = currPct - prevPct;
            const sign = diffPct > 0.004 ? "+" : "";
            fcHtml += `<td class="num">${sign}${diffPct.toFixed(2)}%</td>`;
          }
        }
      });
      const ytdFcPct = ytdTurn ? ((ytdCogs / ytdTurn) * 100).toFixed(2) + "%" : "0.00%";
      fcHtml += `<td class="num"><strong>${ytdFcPct}</strong></td></tr>`;
      tbHtml += fcHtml;
    }
  });

  tbody.innerHTML = tbHtml;
}

// Keep MoM view automatically synced whenever tab is opened or a month is saved
document.addEventListener("click", (e) => {
  if (e.target && (e.target.closest('[data-tab="tab-mom"]') || e.target.id === "btnSaveSnapshot")) {
    setTimeout(() => {
      if (typeof renderMomTab === "function") renderMomTab();
    }, 30);
  }
});

// ============================================================================
// MONTH-OVER-MONTH EXCEL (.XLSX) EXPORT — EXACT MATCH TO UPLOADED TEMPLATE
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
    alert("Excel export requires internet connection to load the spreadsheet library.");
    return;
  }

  const fyDef = ensureMomFyOptions();
  const { cols, monthFins } = buildMomColumns(fyDef);
  const monthCols = cols.filter(c => c.type === "MONTH");
  const detailMode = (document.getElementById("momDetailSelect") || {}).value || "DETAILED";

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

  const totalColsCount = 1 + monthCols.length + 1;
  const allColLetters = [];
  for (let c = 0; c < totalColsCount; c++) allColLetters.push(excelColLetter(c));

  const firstMonthCol = excelColLetter(1);
  const lastMonthCol = excelColLetter(monthCols.length);
  const ytdCol = excelColLetter(totalColsCount - 1);

  const titleRow = [`Sabino Canyon Spur - Month-over-Month Income Statement (${fyDef.label})`];
  while (titleRow.length < totalColsCount) titleRow.push("");

  const spacerRow = new Array(totalColsCount).fill("");
  const headerRow = ["Account / Category", ...monthCols.map(c => c.label), "FY YTD"];

  const aoa = [titleRow, spacerRow, headerRow];
  const exportRowsMeta = [];
  const rowIndexMap = {};
  const secRowBounds = {};
  let rNum = 4;
  let pendingHeaderRow = null;

  COA.forEach(row => {
    if (isMomExcludedSection(row)) return;

    if (row.type === "HEADER") {
      pendingHeaderRow = detailMode === "SUMMARY" ? null : row;
      return;
    }

    if (row.code) {
      if (detailMode === "SUMMARY") return;

      const anyNonZero = fyDef.months.some(ym => {
        const e = monthFins[ym];
        return e && Math.abs(e.fin.accTotals[row.code] || 0) >= 0.005;
      });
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
      monthCols.forEach((col, mIdx) => {
        const colL = excelColLetter(1 + mIdx);
        const val = col.entry ? Number(getMetricValueFromFin(col.entry.fin, row).toFixed(2)) : 0;
        ytdSum += val;

        if (row.code === "8010" && col.entry && col.entry.fin && col.entry.fin.pilotActive && secRowBounds["REV"]) {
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

      monthCols.forEach((col, mIdx) => {
        const colL = excelColLetter(1 + mIdx);
        const mCogs = col.entry ? Number(col.entry.fin.totalCogs || 0) : 0;
        const mTurn = col.entry ? Number(col.entry.fin.netTurnover || 0) : 0;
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
    monthCols.forEach((col, mIdx) => {
      const colL = excelColLetter(1 + mIdx);
      const numVal = col.entry ? Number(getMetricValueFromFin(col.entry.fin, row).toFixed(2)) : 0;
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
  for (let i = 0; i < monthCols.length; i++) colWidths.push({ wch: 16 });
  colWidths.push({ wch: 18 });
  ws["!cols"] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Month_over_Month_PnL");
  const outName = `Sabino_Canyon_Spur_Financial_FY${fyDef.startYear}_${fyDef.startYear + 1}.xlsx`;
  XLSX.writeFile(wb, outName);
  showToast(`Exported Spur MoM Excel Workbook: ${outName}`);
}
