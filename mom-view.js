// ============================================================================
// 7. MONTH-OVER-MONTH (MoM) TRACKING ENGINE (OCT–FEB / MAR–SEP) & XLSX EXPORT
// ============================================================================
const LOCKED_MOM_BASELINES = {
  "2026-10": {
    period: "2026-10",
    label: "Oct 2026 (Locked Pre-Nov COA)",
    accounts: {
      // Revenue (4000–4999) -> Net Turnover: R 1,539,320.70
      "4010": 1428450.20,
      "4020": 98420.50,
      "4090": 12450.00,

      // COGS (5000–5999) -> Total COGS: R 519,480.02 | GP: R 1,019,840.68
      "5010": 368420.15,
      "5020": 64120.30,
      "5030": 28450.10,
      "5040": 41289.47,
      "5050": 17200.00,

      // Labour (6000–6999) -> Total Labour: R 337,051.09 (incl. 5 pre-Nov COA accounts)
      "6010": 58500.00,
      "6020": 154280.40,
      "6030": 59420.66,
      "6040": 8450.00,
      "6060": 4157.88,
      "6070": 5000.00,
      "6080": 16457.49,
      "6090": 3054.13,
      "6100": 905.53,
      "6110": 18945.00,
      "6210": 4120.00,
      "6220": 3760.00,

      // OPEX (7000–7999) -> Total OPEX: R 355,885.54 (incl. 7040 pre-Nov COA account)
      "7010": 84662.64,
      "7020": 67730.11,
      "7030": 12450.00,
      "7040": 400.00,
      "7110": 18420.50,
      "7210": 76420.80,
      "7220": 22840.00,
      "7230": 9450.25,
      "7250": 4890.00,
      "7310": 11240.60,
      "7320": 3450.00,
      "7330": 6850.00,
      "7340": 14820.34,
      "7410": 3120.00,
      "7420": 4950.00,
      "7430": 5800.00,
      "7440": 1890.00,
      "7460": 6500.30,

      // Occupancy (8000–8499) -> Total Occupancy: R 120,385.54 (incl. 8060 pre-Nov COA account)
      "8010": 98450.00,
      "8030": 9420.28,
      "8060": 6093.26,
      "8110": 6422.00,

      // Non-Operating (8500–8999) -> Total Below: R 2,721.01 | NPBT: R 203,797.50
      "8520": 2721.01
    },
    subtotals: {
      NET_TURNOVER: 1539320.70,
      TOTAL_COGS: 519480.02,
      GROSS_PROFIT: 1019840.68,
      TOTAL_LABOUR: 337051.09,
      PRIME_COST: 856531.11,
      TOTAL_OPEX: 355885.54,
      CONTROLLABLE_PROFIT: 326904.05,
      TOTAL_OCCUPANCY: 120385.54,
      EBITDA: 206518.51,
      TOTAL_BELOW: 2721.01,
      NET_PROFIT: 203797.50
    }
  }
};

// Pre-November 2026 COA accounts retained strictly for Oct 2026 baseline rendering & Excel =SUM() parity
const LEGACY_MOM_ACCOUNTS_BY_AFTER_CODE = {
  "6050": [
    { code: "6060", name: "Pre-Nov 2026 Labour Account (6060)", sec: "LABOUR", group: "Labour (Oct Legacy)", isLegacyOct: true },
    { code: "6070", name: "Pre-Nov 2026 Labour Account (6070)", sec: "LABOUR", group: "Labour (Oct Legacy)", isLegacyOct: true },
    { code: "6080", name: "Pre-Nov 2026 Labour Account (6080)", sec: "LABOUR", group: "Labour (Oct Legacy)", isLegacyOct: true },
    { code: "6090", name: "Pre-Nov 2026 Labour Account (6090)", sec: "LABOUR", group: "Labour (Oct Legacy)", isLegacyOct: true },
    { code: "6100", name: "Pre-Nov 2026 Labour Account (6100)", sec: "LABOUR", group: "Labour (Oct Legacy)", isLegacyOct: true }
  ],
  "7030": [
    { code: "7040", name: "Pre-Nov 2026 OPEX Account (7040)", sec: "OPEX", group: "Operating Expenses (Oct Legacy)", isLegacyOct: true }
  ],
  "8050": [
    { code: "8060", name: "Pre-Nov 2026 Occupancy Account (8060)", sec: "OCC", group: "Occupancy (Oct Legacy)", isLegacyOct: true }
  ]
};

function buildMomRowSequence() {
  const seq = [];
  COA.forEach(row => {
    if (typeof isPnlExcludedSection === "function" && isPnlExcludedSection(row)) return;
    if (row.sec === "BS" || row.type === "CASH" || row.key === "NET_CASH") return;
    if (row.code === "EXCLUDE" || (row.code && row.code.startsWith("BS-"))) return;
    if (row.type === "HEADER" && /BALANCE SHEET|EXCLUDED ITEMS/i.test(row.label || "")) return;

    seq.push(row);
    if (row.code && LEGACY_MOM_ACCOUNTS_BY_AFTER_CODE[row.code]) {
      LEGACY_MOM_ACCOUNTS_BY_AFTER_CODE[row.code].forEach(legRow => seq.push(legRow));
    }
  });
  return seq;
}

function getMomCycleSlots() {
  const cycleVal = document.getElementById("momCycleSelect")?.value || "OCT_FEB";
  const yearVal = Number(document.getElementById("momStartYearSelect")?.value || 2026);
  const nextYear = yearVal + 1;

  if (cycleVal === "MAR_SEP") {
    return [
      { period: `${yearVal}-03`, label: `Mar ${yearVal}`, shortLabel: `Mar ${String(yearVal).slice(-2)}` },
      { period: `${yearVal}-04`, label: `Apr ${yearVal}`, shortLabel: `Apr ${String(yearVal).slice(-2)}` },
      { period: `${yearVal}-05`, label: `May ${yearVal}`, shortLabel: `May ${String(yearVal).slice(-2)}` },
      { period: `${yearVal}-06`, label: `Jun ${yearVal}`, shortLabel: `Jun ${String(yearVal).slice(-2)}` },
      { period: `${yearVal}-07`, label: `Jul ${yearVal}`, shortLabel: `Jul ${String(yearVal).slice(-2)}` },
      { period: `${yearVal}-08`, label: `Aug ${yearVal}`, shortLabel: `Aug ${String(yearVal).slice(-2)}` },
      { period: `${yearVal}-09`, label: `Sep ${yearVal}`, shortLabel: `Sep ${String(yearVal).slice(-2)}` }
    ];
  }

  return [
    { period: `${yearVal}-10`, label: `Oct ${yearVal}`, shortLabel: `Oct ${String(yearVal).slice(-2)}` },
    { period: `${yearVal}-11`, label: `Nov ${yearVal}`, shortLabel: `Nov ${String(yearVal).slice(-2)}` },
    { period: `${yearVal}-12`, label: `Dec ${yearVal}`, shortLabel: `Dec ${String(yearVal).slice(-2)}` },
    { period: `${nextYear}-01`, label: `Jan ${nextYear}`, shortLabel: `Jan ${String(nextYear).slice(-2)}` },
    { period: `${nextYear}-02`, label: `Feb ${nextYear}`, shortLabel: `Feb ${String(nextYear).slice(-2)}` }
  ];
}

function buildBaselineFin(baselineObj) {
  const accTotals = {};
  const accCounts = {};
  const rowSeq = buildMomRowSequence();

  rowSeq.forEach(r => {
    if (r.code) {
      const val = Number((baselineObj.accounts && baselineObj.accounts[r.code]) || 0);
      accTotals[r.code] = val;
      accCounts[r.code] = Math.abs(val) >= 0.005 ? 1 : 0;
    }
  });

  const sumBySec = (sec) =>
    rowSeq.filter(r => r.code && r.sec === sec).reduce((s, r) => s + (accTotals[r.code] || 0), 0);

  const sub = baselineObj.subtotals || {};
  const netTurnover = sub.NET_TURNOVER !== undefined ? sub.NET_TURNOVER : sumBySec("REV");
  const totalCogs = sub.TOTAL_COGS !== undefined ? sub.TOTAL_COGS : sumBySec("COGS");
  const grossProfit = sub.GROSS_PROFIT !== undefined ? sub.GROSS_PROFIT : (netTurnover - totalCogs);
  const totalLabour = sub.TOTAL_LABOUR !== undefined ? sub.TOTAL_LABOUR : sumBySec("LABOUR");
  const primeCost = sub.PRIME_COST !== undefined ? sub.PRIME_COST : (totalCogs + totalLabour);
  const totalOpex = sub.TOTAL_OPEX !== undefined ? sub.TOTAL_OPEX : sumBySec("OPEX");
  const controllableProfit = sub.CONTROLLABLE_PROFIT !== undefined ? sub.CONTROLLABLE_PROFIT : (grossProfit - totalLabour - totalOpex);
  const totalOccupancy = sub.TOTAL_OCCUPANCY !== undefined ? sub.TOTAL_OCCUPANCY : sumBySec("OCC");
  const ebitda = sub.EBITDA !== undefined ? sub.EBITDA : (controllableProfit - totalOccupancy);
  const totalBelow = sub.TOTAL_BELOW !== undefined ? sub.TOTAL_BELOW : sumBySec("BELOW");
  const netProfitBeforeTax = sub.NET_PROFIT !== undefined ? sub.NET_PROFIT : (ebitda - totalBelow);

  return {
    pilotActive: false,
    accTotals,
    accCounts,
    netTurnover,
    totalCogs,
    grossProfit,
    totalLabour,
    primeCost,
    totalOpex,
    controllableProfit,
    totalOccupancy,
    ebitda,
    totalBelow,
    netProfitBeforeTax
  };
}

function resolveMomColumnData(period) {
  // 1. Check explicit user slot override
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
    if (overrideId === "__EMPTY__") {
      return { period, sourceType: "EMPTY", sourceLabel: "Not Loaded", selectedId: "__EMPTY__", hasData: false, fin: null };
    }
    if (savedSnapshots[overrideId]) {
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

  // 2. Active working draft matching this period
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

  // 3. Saved snapshot matching this period
  const matchingSnaps = Object.values(savedSnapshots)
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

  // 4. Locked historical baseline (e.g. Oct 2026)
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

  // 5. Empty month slot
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
  persistMomOverrides();
  renderMomTab();
};

function renderMomSlotSelectors(slots, resolvedCols) {
  const container = document.getElementById("momSlotSelectors");
  if (!container) return;

  const allSnaps = Object.values(savedSnapshots).sort((a, b) =>
    String(b.period || "").localeCompare(String(a.period || ""))
  );

  container.innerHTML = slots.map((slot, idx) => {
    const col = resolvedCols[idx];
    const currentOverride = momSlotOverrides[slot.period] || "__AUTO__";

    let opts = `<option value="__AUTO__" ${currentOverride === "__AUTO__" ? "selected" : ""}>Auto (${escapeHtml(col.sourceLabel)})</option>`;
    if (LOCKED_MOM_BASELINES[slot.period]) {
      opts += `<option value="__LOCKED__" ${currentOverride === "__LOCKED__" ? "selected" : ""}>${escapeHtml(LOCKED_MOM_BASELINES[slot.period].label)}</option>`;
    }
    allSnaps.forEach(s => {
      const pTag = s.period ? `[${s.period}] ` : "";
      opts += `<option value="${escapeAttr(s.id)}" ${currentOverride === s.id ? "selected" : ""}>${escapeHtml(pTag + s.name)}</option>`;
    });
    opts += `<option value="__EMPTY__" ${currentOverride === "__EMPTY__" ? "selected" : ""}>-- Leave Blank --</option>`;

    const badgeCls = col.sourceType === "LOCKED"
      ? "badge-blue"
      : (col.hasData ? "badge-green" : "badge-gray");

    return `<div style="display:flex; flex-direction:column; gap:4px; min-width:170px; background:#f8fafc; border:1px solid var(--qb-border); border-radius:6px; padding:7px 9px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <strong style="font-size:12px; color:var(--qb-text);">${escapeHtml(slot.label)}</strong>
        <span class="badge ${badgeCls}" style="font-size:10px; padding:1px 6px;">${col.sourceType}</span>
      </div>
      <select style="font-size:11.5px; padding:4px 6px;" onchange="onChangeMomSlotSource('${escapeAttr(slot.period)}', this.value)">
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

function renderMomTab() {
  const thead = document.getElementById("momTableHead");
  const tbody = document.getElementById("momTableBody");
  if (!thead || !tbody) return;

  const slots = getMomCycleSlots();
  const resolvedCols = slots.map(s => resolveMomColumnData(s.period));
  renderMomSlotSelectors(slots, resolvedCols);

  const populatedIndices = [];
  resolvedCols.forEach((c, i) => {
    if (c.hasData && c.fin) populatedIndices.push(i);
  });

  const hasVarianceCols = populatedIndices.length >= 2;
  const latestIdx = hasVarianceCols ? populatedIndices[populatedIndices.length - 1] : -1;
  const prevIdx = hasVarianceCols ? populatedIndices[populatedIndices.length - 2] : -1;

  const stripEl = document.getElementById("momSummaryStrip");
  if (stripEl) {
    if (hasVarianceCols) {
      stripEl.textContent = `Comparing ${slots[latestIdx].label} vs ${slots[prevIdx].label} (${populatedIndices.length} active months in cycle)`;
    } else if (populatedIndices.length === 1) {
      stripEl.textContent = `${slots[populatedIndices[0]].label} loaded — save or select a second month to view MoM R & % variance`;
    } else {
      stripEl.textContent = `No months loaded in selected cycle`;
    }
  }

  // Build sticky header
  let headHtml = `<tr>
    <th class="mom-sticky-1" style="min-width:255px;">2026 Spur USAR Account</th>
    <th class="mom-sticky-2" style="min-width:74px;">GL Code</th>`;

  slots.forEach((slot, idx) => {
    const col = resolvedCols[idx];
    const tag = col.sourceType === "LOCKED" ? " (Locked)" : (col.hasData ? "" : " (Empty)");
    headHtml += `<th class="num" style="min-width:122px;">${escapeHtml(slot.shortLabel)} ZAR${tag}</th>
      <th class="num" style="min-width:68px; color:var(--qb-text-muted);">%</th>`;
  });

  if (hasVarianceCols) {
    headHtml += `<th class="num" style="min-width:124px; background:#eef2ff;">Var (${escapeHtml(slots[latestIdx].shortLabel)} vs ${escapeHtml(slots[prevIdx].shortLabel)})</th>
      <th class="num" style="min-width:74px; background:#eef2ff;">Var %</th>`;
  }
  headHtml += `</tr>`;
  thead.innerHTML = headHtml;

  const totalColSpan = 2 + slots.length * 2 + (hasVarianceCols ? 2 : 0);
  const rowSeq = buildMomRowSequence();
  const colSubtotals = resolvedCols.map(c => getMomSubtotalMap(c.fin));

  let bodyHtml = "";
  let pendingHeader = null;

  rowSeq.forEach(row => {
    if (row.type === "HEADER") {
      pendingHeader = row;
      return;
    }

    if (row.code) {
      const vals = resolvedCols.map(c => (c.hasData && c.fin ? Number(c.fin.accTotals[row.code] || 0) : 0));
      const allZero = vals.every(v => Math.abs(v) < 0.005);
      if (allZero) return;

      if (pendingHeader) {
        bodyHtml += `<tr class="sec-header"><td class="mom-sticky-1">${escapeHtml(pendingHeader.label)}</td><td class="mom-sticky-2"></td><td colspan="${totalColSpan - 2}"></td></tr>`;
        pendingHeader = null;
      }

      const legacyBadge = row.isLegacyOct
        ? ` <span class="badge badge-blue" style="font-size:10px; padding:1px 5px; margin-left:4px;">Oct COA</span>`
        : "";

      bodyHtml += `<tr>
        <td class="mom-sticky-1" style="font-weight:600;">${escapeHtml(row.name)}${legacyBadge}</td>
        <td class="mom-sticky-2"><span class="badge badge-gray">${escapeHtml(row.code)}</span></td>`;

      resolvedCols.forEach((col, i) => {
        if (!col.hasData || !col.fin) {
          bodyHtml += `<td class="num" style="color:var(--qb-text-muted);">&mdash;</td><td class="num" style="color:var(--qb-text-muted);">&mdash;</td>`;
        } else {
          const v = vals[i];
          bodyHtml += `<td class="num">${fmtZar(v)}</td>
            <td class="num" style="color:var(--qb-text-secondary);">${fmtPct(v, col.fin.netTurnover)}</td>`;
        }
      });

      if (hasVarianceCols) {
        const vLatest = vals[latestIdx];
        const vPrev = vals[prevIdx];
        const diff = vLatest - vPrev;
        const pctVar = Math.abs(vPrev) >= 0.005 ? ((diff / Math.abs(vPrev)) * 100).toFixed(1) + "%" : (Math.abs(vLatest) >= 0.005 ? "New" : "0.0%");
        const isRev = row.sec === "REV";
        const favorable = isRev ? diff >= 0 : diff <= 0;
        const color = Math.abs(diff) < 0.005 ? "var(--qb-text-muted)" : (favorable ? "var(--qb-green-hover)" : "var(--qb-red)");

        bodyHtml += `<td class="num" style="font-weight:700; color:${color}; background:#f8faff;">${fmtZar(diff)}</td>
          <td class="num" style="font-weight:600; color:${color}; background:#f8faff;">${pctVar}</td>`;
      }

      bodyHtml += `</tr>`;
    } else {
      pendingHeader = null;
      const cls = row.type === "FINAL"
        ? "final-row"
        : (row.type === "KPI" ? "kpi-row" : "subtotal-row");

      bodyHtml += `<tr class="${cls}">
        <td class="mom-sticky-1">${escapeHtml(row.label)}</td>
        <td class="mom-sticky-2">&mdash;</td>`;

      resolvedCols.forEach((col, i) => {
        if (!col.hasData || !col.fin) {
          bodyHtml += `<td class="num">&mdash;</td><td class="num">&mdash;</td>`;
        } else {
          const v = colSubtotals[i][row.key] || 0;
          bodyHtml += `<td class="num">${fmtZar(v)}</td>
            <td class="num">${fmtPct(v, col.fin.netTurnover)}</td>`;
        }
      });

      if (hasVarianceCols) {
        const vLatest = colSubtotals[latestIdx][row.key] || 0;
        const vPrev = colSubtotals[prevIdx][row.key] || 0;
        const diff = vLatest - vPrev;
        const pctVar = Math.abs(vPrev) >= 0.005 ? ((diff / Math.abs(vPrev)) * 100).toFixed(1) + "%" : (Math.abs(vLatest) >= 0.005 ? "New" : "0.0%");
        const isCostSubtotal = row.key === "TOTAL_COGS" || row.key === "TOTAL_LABOUR" || row.key === "PRIME_COST" || row.key === "TOTAL_OPEX" || row.key === "TOTAL_OCCUPANCY" || row.key === "TOTAL_BELOW";
        const favorable = isCostSubtotal ? diff <= 0 : diff >= 0;
        const color = Math.abs(diff) < 0.005 ? "inherit" : (favorable ? "var(--qb-green-hover)" : "var(--qb-red)");

        bodyHtml += `<td class="num" style="color:${color};">${fmtZar(diff)}</td>
          <td class="num" style="color:${color};">${pctVar}</td>`;
      }

      bodyHtml += `</tr>`;
    }
  });

  tbody.innerHTML = bodyHtml;
}

// ============================================================================
// 7B. MULTI-MONTH EXCEL WORKBOOK EXPORT WITH LIVE =SUM(...) FORMULAS
// ============================================================================
function colIndexToExcelLetter(idx0) {
  let n = idx0 + 1;
  let s = "";
  while (n > 0) {
    const mod = (n - 1) % 26;
    s = String.fromCharCode(65 + mod) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function exportMomWorkbook() {
  if (typeof XLSX === "undefined") {
    alert("Excel export library (xlsx-js-style) is still loading. Please try again in a moment.");
    return;
  }

  const slots = getMomCycleSlots();
  const resolvedCols = slots.map(s => resolveMomColumnData(s.period));
  const populatedIndices = [];
  resolvedCols.forEach((c, i) => { if (c.hasData && c.fin) populatedIndices.push(i); });

  const hasVarianceCols = populatedIndices.length >= 2;
  const latestIdx = hasVarianceCols ? populatedIndices[populatedIndices.length - 1] : -1;
  const prevIdx = hasVarianceCols ? populatedIndices[populatedIndices.length - 2] : -1;

  const generatedStamp = new Date().toLocaleDateString("en-ZA", { year: "numeric", month: "short", day: "2-digit" });
  const wsData = [
    ["SABINO CANYON SPUR — MONTH-OVER-MONTH INCOME STATEMENT (2026 USAR)"],
    [`Generated: ${generatedStamp}`],
    []
  ];

  const headerRow = ["Account Description", "GL Code"];
  slots.forEach(s => {
    headerRow.push(`${s.shortLabel} (ZAR)`, `${s.shortLabel} %`);
  });
  if (hasVarianceCols) {
    headerRow.push(`Variance (${slots[latestIdx].shortLabel} vs ${slots[prevIdx].shortLabel})`, "Variance %");
  }
  wsData.push(headerRow);

  const rowSeq = buildMomRowSequence();
  const excelRowByKey = {};
  let sectionStartExcelRow = null;
  let netTurnoverExcelRow = 5;

  const fontBase = { name: "Calibri", sz: 10, color: { rgb: "1F2937" } };
  const fontBold = { name: "Calibri", sz: 10, bold: true, color: { rgb: "111827" } };
  const fontHeader = { name: "Calibri", sz: 10, bold: true, color: { rgb: "FFFFFF" } };
  const fillTitle = { fgColor: { rgb: "1E293B" } };
  const fillSec = { fgColor: { rgb: "E2E8F0" } };
  const fillSub = { fgColor: { rgb: "F1F5F9" } };
  const fillKpi = { fgColor: { rgb: "EFF6FF" } };
  const fillFinal = { fgColor: { rgb: "DCFCE7" } };
  const borderThin = {
    top: { style: "thin", color: { rgb: "CBD5E1" } },
    bottom: { style: "thin", color: { rgb: "CBD5E1" } }
  };
  const borderDouble = {
    top: { style: "thin", color: { rgb: "16A34A" } },
    bottom: { style: "double", color: { rgb: "16A34A" } }
  };

  const cellStyles = {}; // "R_C" -> style object
  const setStyle = (r, c, st) => { cellStyles[`${r}_${c}`] = st; };

  // Title & header styling
  setStyle(0, 0, { font: { name: "Calibri", sz: 13, bold: true, color: { rgb: "111827" } } });
  setStyle(1, 0, { font: { name: "Calibri", sz: 9.5, italic: true, color: { rgb: "64748B" } } });
  for (let c = 0; c < headerRow.length; c++) {
    setStyle(3, c, {
      font: fontHeader,
      fill: fillTitle,
      alignment: { horizontal: c >= 2 ? "right" : "left", vertical: "center" }
    });
  }

  let pendingHeader = null;

  rowSeq.forEach(row => {
    if (row.type === "HEADER") {
      pendingHeader = row;
      return;
    }

    if (row.code) {
      const vals = resolvedCols.map(c => (c.hasData && c.fin ? Number(c.fin.accTotals[row.code] || 0) : 0));
      if (vals.every(v => Math.abs(v) < 0.005)) return;

      if (pendingHeader) {
        const rIdx = wsData.length;
        const secArr = new Array(headerRow.length).fill("");
        secArr[0] = pendingHeader.label;
        wsData.push(secArr);
        for (let c = 0; c < headerRow.length; c++) {
          setStyle(rIdx, c, { font: fontBold, fill: fillSec });
        }
        sectionStartExcelRow = wsData.length + 1; // 1-based Excel row of first account in section
        pendingHeader = null;
      }

      const rIdx = wsData.length;
      const excelRowNum = rIdx + 1;
      const lineArr = [row.name, row.code];

      resolvedCols.forEach((col, i) => {
        const valColIdx = 2 + i * 2;
        const valColLetter = colIndexToExcelLetter(valColIdx);
        const amt = col.hasData && col.fin ? vals[i] : 0;
        lineArr.push(amt);
        lineArr.push({ f: `IF(${valColLetter}${netTurnoverExcelRow}=0,0,${valColLetter}${excelRowNum}/${valColLetter}${netTurnoverExcelRow})` });

        setStyle(rIdx, valColIdx, { font: fontBase, numFmt: "#,##0.00;(#,##0.00);\"-\"" });
        setStyle(rIdx, valColIdx + 1, { font: fontBase, numFmt: "0.0%" });
      });

      if (hasVarianceCols) {
        const latLetter = colIndexToExcelLetter(2 + latestIdx * 2);
        const prvLetter = colIndexToExcelLetter(2 + prevIdx * 2);
        const varColIdx = 2 + slots.length * 2;
        const varLetter = colIndexToExcelLetter(varColIdx);

        lineArr.push({ f: `${latLetter}${excelRowNum}-${prvLetter}${excelRowNum}` });
        lineArr.push({ f: `IF(ABS(${prvLetter}${excelRowNum})<0.005,0,${varLetter}${excelRowNum}/ABS(${prvLetter}${excelRowNum}))` });

        setStyle(rIdx, varColIdx, { font: fontBold, numFmt: "#,##0.00;(#,##0.00);\"-\"" });
        setStyle(rIdx, varColIdx + 1, { font: fontBase, numFmt: "0.0%" });
      }

      setStyle(rIdx, 0, { font: fontBase });
      setStyle(rIdx, 1, { font: fontBase, alignment: { horizontal: "center" } });
      wsData.push(lineArr);
    } else {
      pendingHeader = null;
      const rIdx = wsData.length;
      const excelRowNum = rIdx + 1;
      excelRowByKey[row.key] = excelRowNum;
      if (row.key === "NET_TURNOVER") netTurnoverExcelRow = excelRowNum;

      const sectionEndExcelRow = excelRowNum - 1;
      const subArr = [row.label, ""];

      const rowFill = row.type === "FINAL" ? fillFinal : (row.type === "KPI" ? fillKpi : fillSub);
      const rowBorder = row.type === "FINAL" ? borderDouble : borderThin;

      resolvedCols.forEach((col, i) => {
        const valColIdx = 2 + i * 2;
        const L = colIndexToExcelLetter(valColIdx);
        let formulaStr = "0";

        if (row.type === "SUBTOTAL" && row.sec) {
          formulaStr = sectionStartExcelRow && sectionEndExcelRow >= sectionStartExcelRow
            ? `SUM(${L}${sectionStartExcelRow}:${L}${sectionEndExcelRow})`
            : "0";
        } else if (row.key === "GROSS_PROFIT") {
          formulaStr = `${L}${excelRowByKey.NET_TURNOVER}-${L}${excelRowByKey.TOTAL_COGS}`;
        } else if (row.key === "PRIME_COST") {
          formulaStr = `${L}${excelRowByKey.TOTAL_COGS}+${L}${excelRowByKey.TOTAL_LABOUR}`;
        } else if (row.key === "CONTROLLABLE_PROFIT") {
          formulaStr = `${L}${excelRowByKey.GROSS_PROFIT}-${L}${excelRowByKey.TOTAL_LABOUR}-${L}${excelRowByKey.TOTAL_OPEX}`;
        } else if (row.key === "EBITDA") {
          formulaStr = `${L}${excelRowByKey.CONTROLLABLE_PROFIT}-${L}${excelRowByKey.TOTAL_OCCUPANCY}`;
        } else if (row.key === "NET_PROFIT") {
          formulaStr = `${L}${excelRowByKey.EBITDA}-${L}${excelRowByKey.TOTAL_BELOW}`;
        }

        subArr.push({ f: formulaStr });
        subArr.push({ f: `IF(${L}${netTurnoverExcelRow}=0,0,${L}${excelRowNum}/${L}${netTurnoverExcelRow})` });

        setStyle(rIdx, valColIdx, { font: fontBold, fill: rowFill, border: rowBorder, numFmt: "#,##0.00;(#,##0.00);\"-\"" });
        setStyle(rIdx, valColIdx + 1, { font: fontBold, fill: rowFill, border: rowBorder, numFmt: "0.0%" });
      });

      if (hasVarianceCols) {
        const latLetter = colIndexToExcelLetter(2 + latestIdx * 2);
        const prvLetter = colIndexToExcelLetter(2 + prevIdx * 2);
        const varColIdx = 2 + slots.length * 2;
        const varLetter = colIndexToExcelLetter(varColIdx);

        subArr.push({ f: `${latLetter}${excelRowNum}-${prvLetter}${excelRowNum}` });
        subArr.push({ f: `IF(ABS(${prvLetter}${excelRowNum})<0.005,0,${varLetter}${excelRowNum}/ABS(${prvLetter}${excelRowNum}))` });

        setStyle(rIdx, varColIdx, { font: fontBold, fill: rowFill, border: rowBorder, numFmt: "#,##0.00;(#,##0.00);\"-\"" });
        setStyle(rIdx, varColIdx + 1, { font: fontBold, fill: rowFill, border: rowBorder, numFmt: "0.0%" });
      }

      setStyle(rIdx, 0, { font: fontBold, fill: rowFill, border: rowBorder });
      setStyle(rIdx, 1, { font: fontBold, fill: rowFill, border: rowBorder, alignment: { horizontal: "center" } });
      wsData.push(subArr);
      sectionStartExcelRow = null;
    }
  });

  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Apply styles & column widths
  Object.keys(cellStyles).forEach(key => {
    const [r, c] = key.split("_").map(Number);
    const addr = XLSX.utils.encode_cell({ r, c });
    if (ws[addr]) ws[addr].s = cellStyles[key];
  });

  const colsWidth = [{ wch: 44 }, { wch: 11 }];
  slots.forEach(() => { colsWidth.push({ wch: 16 }, { wch: 9 }); });
  if (hasVarianceCols) colsWidth.push({ wch: 18 }, { wch: 11 });
  ws["!cols"] = colsWidth;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "MoM_2026_Income_Statement");

  const cycleTag = document.getElementById("momCycleSelect")?.value || "OCT_FEB";
  const yearTag = document.getElementById("momStartYearSelect")?.value || "2026";
  XLSX.writeFile(wb, `Sabino_Canyon_Spur_MoM_${cycleTag}_${yearTag}.xlsx`);
  showToast("Exported Month-over-Month Excel workbook with live =SUM() formulas");
}
