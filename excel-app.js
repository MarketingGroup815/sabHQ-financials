// ============================================================================
// 8. FORMULA-PRESERVING EXCEL EXPORT, SPUR PDF EXPORT & APPLICATION BOOTSTRAP
// ============================================================================
const XLS_FONT_FAMILY = "Calibri";

const XLS_STYLES = {
  title: {
    font: { name: XLS_FONT_FAMILY, sz: 14, bold: true, color: { rgb: "FFFFFF" } },
    fill: { fgColor: { rgb: "8B1E24" } },
    alignment: { horizontal: "left", vertical: "center" }
  },
  subtitle: {
    font: { name: XLS_FONT_FAMILY, sz: 10, italic: true, color: { rgb: "374151" } },
    fill: { fgColor: { rgb: "F3F4F6" } },
    alignment: { horizontal: "left", vertical: "center" }
  },
  tableHeader: {
    font: { name: XLS_FONT_FAMILY, sz: 10, bold: true, color: { rgb: "FFFFFF" } },
    fill: { fgColor: { rgb: "1F2937" } },
    alignment: { horizontal: "left", vertical: "center", wrapText: true },
    border: {
      top: { style: "thin", color: { rgb: "111827" } },
      bottom: { style: "medium", color: { rgb: "111827" } }
    }
  },
  tableHeaderRight: {
    font: { name: XLS_FONT_FAMILY, sz: 10, bold: true, color: { rgb: "FFFFFF" } },
    fill: { fgColor: { rgb: "1F2937" } },
    alignment: { horizontal: "right", vertical: "center", wrapText: true },
    border: {
      top: { style: "thin", color: { rgb: "111827" } },
      bottom: { style: "medium", color: { rgb: "111827" } }
    }
  },
  secHeader: {
    font: { name: XLS_FONT_FAMILY, sz: 10, bold: true, color: { rgb: "7F1D1D" } },
    fill: { fgColor: { rgb: "FEE2E2" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "FCA5A5" } },
      bottom: { style: "thin", color: { rgb: "FCA5A5" } }
    }
  },
  dataText: {
    font: { name: XLS_FONT_FAMILY, sz: 10, color: { rgb: "111827" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: { bottom: { style: "hair", color: { rgb: "E5E7EB" } } }
  },
  dataCenter: {
    font: { name: XLS_FONT_FAMILY, sz: 10, color: { rgb: "374151" } },
    alignment: { horizontal: "center", vertical: "center" },
    border: { bottom: { style: "hair", color: { rgb: "E5E7EB" } } }
  },
  dataZar: {
    font: { name: XLS_FONT_FAMILY, sz: 10, color: { rgb: "111827" } },
    numFmt: "#,##0.00;(#,##0.00);\"-\"",
    alignment: { horizontal: "right", vertical: "center" },
    border: { bottom: { style: "hair", color: { rgb: "E5E7EB" } } }
  },
  dataPct: {
    font: { name: XLS_FONT_FAMILY, sz: 10, color: { rgb: "4B5563" } },
    numFmt: "0.0%",
    alignment: { horizontal: "right", vertical: "center" },
    border: { bottom: { style: "hair", color: { rgb: "E5E7EB" } } }
  },
  subtotalText: {
    font: { name: XLS_FONT_FAMILY, sz: 10, bold: true, color: { rgb: "111827" } },
    fill: { fgColor: { rgb: "F3F4F6" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "9CA3AF" } },
      bottom: { style: "thin", color: { rgb: "9CA3AF" } }
    }
  },
  subtotalZar: {
    font: { name: XLS_FONT_FAMILY, sz: 10, bold: true, color: { rgb: "111827" } },
    fill: { fgColor: { rgb: "F3F4F6" } },
    numFmt: "#,##0.00;(#,##0.00);\"-\"",
    alignment: { horizontal: "right", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "9CA3AF" } },
      bottom: { style: "thin", color: { rgb: "9CA3AF" } }
    }
  },
  subtotalPct: {
    font: { name: XLS_FONT_FAMILY, sz: 10, bold: true, color: { rgb: "374151" } },
    fill: { fgColor: { rgb: "F3F4F6" } },
    numFmt: "0.0%",
    alignment: { horizontal: "right", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "9CA3AF" } },
      bottom: { style: "thin", color: { rgb: "9CA3AF" } }
    }
  },
  kpiText: {
    font: { name: XLS_FONT_FAMILY, sz: 10, bold: true, color: { rgb: "1E3A8A" } },
    fill: { fgColor: { rgb: "EFF6FF" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "93C5FD" } },
      bottom: { style: "thin", color: { rgb: "93C5FD" } }
    }
  },
  kpiZar: {
    font: { name: XLS_FONT_FAMILY, sz: 10, bold: true, color: { rgb: "1E3A8A" } },
    fill: { fgColor: { rgb: "EFF6FF" } },
    numFmt: "#,##0.00;(#,##0.00);\"-\"",
    alignment: { horizontal: "right", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "93C5FD" } },
      bottom: { style: "thin", color: { rgb: "93C5FD" } }
    }
  },
  kpiPct: {
    font: { name: XLS_FONT_FAMILY, sz: 10, bold: true, color: { rgb: "1D4ED8" } },
    fill: { fgColor: { rgb: "EFF6FF" } },
    numFmt: "0.0%",
    alignment: { horizontal: "right", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "93C5FD" } },
      bottom: { style: "thin", color: { rgb: "93C5FD" } }
    }
  },
  finalText: {
    font: { name: XLS_FONT_FAMILY, sz: 11, bold: true, color: { rgb: "14532D" } },
    fill: { fgColor: { rgb: "DCFCE7" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "16A34A" } },
      bottom: { style: "double", color: { rgb: "16A34A" } }
    }
  },
  finalZar: {
    font: { name: XLS_FONT_FAMILY, sz: 11, bold: true, color: { rgb: "14532D" } },
    fill: { fgColor: { rgb: "DCFCE7" } },
    numFmt: "#,##0.00;(#,##0.00);\"-\"",
    alignment: { horizontal: "right", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "16A34A" } },
      bottom: { style: "double", color: { rgb: "16A34A" } }
    }
  },
  finalPct: {
    font: { name: XLS_FONT_FAMILY, sz: 10, bold: true, color: { rgb: "14532D" } },
    fill: { fgColor: { rgb: "DCFCE7" } },
    numFmt: "0.0%",
    alignment: { horizontal: "right", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "16A34A" } },
      bottom: { style: "double", color: { rgb: "16A34A" } }
    }
  }
};

function styleRange(ws, r1, c1, r2, c2, styleObj) {
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      if (!ws[addr]) ws[addr] = { t: "s", v: "" };
      ws[addr].s = styleObj;
    }
  }
}

function buildEffectiveAuditRows(rep, fin) {
  const rows = [];
  if (fin.pilotActive) {
    rows.push(
      {
        id: "PILOT-REV",
        origSection: "Pilot POS",
        csvRow: "MANUAL",
        vendor: "Pilot POS Turnover (Excl. VAT)",
        amount: fin.pilotTurnover,
        code: "4010",
        status: "Pilot POS Override",
        note: "Manual Pilot POS Turnover (Excl. VAT)"
      },
      {
        id: "PILOT-COGS",
        origSection: "Pilot POS",
        csvRow: "MANUAL",
        vendor: "Pilot POS Cost of Sales (Excl. VAT)",
        amount: fin.pilotCogs,
        code: "5010",
        status: "Pilot POS Override",
        note: "Manual Pilot POS Cost of Sales (Excl. VAT)"
      },
      {
        id: "PILOT-RENT",
        origSection: "Pilot POS",
        csvRow: "AUTO",
        vendor: "Pilot POS Base Store Rental (7.0% of Pilot Turnover)",
        amount: fin.pilotBaseRent,
        code: "8010",
        status: "Pilot POS Override",
        note: "Auto-calculated at 7.0% of Pilot Turnover"
      }
    );
  }

  rep.items.forEach(item => {
    const suppressed = isItemSuppressedByPilot(rep, item);
    const effectiveCode = suppressed ? "EXCLUDE" : item.code;
    rows.push({
      id: item.id,
      origSection: item.origSection,
      csvRow: item.csvRow,
      vendor: suppressed ? `[CSV Replaced by Pilot] ${item.vendor}` : item.vendor,
      amount: item.amount,
      code: effectiveCode,
      status: item._status || "Mapped",
      note: item.note || ""
    });
  });

  return rows;
}

function exportCleanExcel() {
  if (!activeReport) return;
  if (typeof XLSX === "undefined") {
    alert("Excel export library (xlsx-js-style) is still loading. Please try again in a moment.");
    return;
  }

  const fin = computeFinancials();
  const wb = XLSX.utils.book_new();
  const generatedDate = new Date().toLocaleDateString("en-ZA", {
    year: "numeric",
    month: "short",
    day: "2-digit"
  });

  // ==========================================================================
  // SHEET 2 DATA FIRST (So Sheet 1 SUMIFS formulas point to exact row range)
  // ==========================================================================
  const effectiveAudit = buildEffectiveAuditRows(activeReport, fin);
  const auditLastRow = Math.max(5, 4 + effectiveAudit.length);

  // ==========================================================================
  // SHEET 1: 2026_Income_Statement (Live =SUMIFS & Cascade Formulas)
  // ==========================================================================
  const pnlAoA = [
    ["SABINO CANYON SPUR — 2026 USAR INCOME STATEMENT", "", "", "", "", ""],
    [`Report: ${activeReport.name} | Period: ${activeReport.period || "Working Draft"} | Generated: ${generatedDate}`, "", "", "", "", ""],
    ["", "", "", "", "", ""],
    ["Account Description", "GL Code", "Section / Group", "Entries", "Amount (ZAR)", "% of Turnover"]
  ];

  const pnlRowStyles = [];
  const rowIndexByKey = {};
  let sectionStartRow = null;
  let netTurnoverRow = 5;

  COA.forEach(row => {
    if (isPnlExcludedSection(row)) return;

    if (row.type === "HEADER") {
      const rIdx = pnlAoA.length;
      pnlAoA.push([row.label, "", "", "", "", ""]);
      pnlRowStyles.push({ rIdx, kind: "HEADER" });
      sectionStartRow = rIdx + 2; // 1-based Excel row of first account below header
      return;
    }

    if (row.code) {
      if (fin.pilotActive && (row.sec === "REV" || row.sec === "COGS") && row.code !== "4010" && row.code !== "5010") {
        return;
      }

      const amt = fin.accTotals[row.code] || 0;
      const cnt = fin.accCounts[row.code] || 0;
      if (Math.abs(amt) < 0.005 && cnt === 0) return;

      const rIdx = pnlAoA.length;
      const excelRow = rIdx + 1;
      pnlAoA.push([
        row.name,
        row.code,
        row.group,
        { f: `COUNTIF(Vendor_Mapping_Audit!$F$5:$F$${auditLastRow}, B${excelRow})` },
        { f: `SUMIFS(Vendor_Mapping_Audit!$E$5:$E$${auditLastRow}, Vendor_Mapping_Audit!$F$5:$F$${auditLastRow}, B${excelRow})` },
        { f: `IF($E$${netTurnoverRow}=0, 0, E${excelRow}/$E$${netTurnoverRow})` }
      ]);
      pnlRowStyles.push({ rIdx, kind: "DATA" });
    } else {
      const rIdx = pnlAoA.length;
      const excelRow = rIdx + 1;
      rowIndexByKey[row.key] = excelRow;
      if (row.key === "NET_TURNOVER") netTurnoverRow = excelRow;

      const secEndRow = excelRow - 1;
      let formulaStr = "0";

      if (row.type === "SUBTOTAL" && row.sec) {
        formulaStr = sectionStartRow && secEndRow >= sectionStartRow
          ? `SUM(E${sectionStartRow}:E${secEndRow})`
          : "0";
      } else if (row.key === "GROSS_PROFIT") {
        formulaStr = `E${rowIndexByKey.NET_TURNOVER}-E${rowIndexByKey.TOTAL_COGS}`;
      } else if (row.key === "PRIME_COST") {
        formulaStr = `E${rowIndexByKey.TOTAL_COGS}+E${rowIndexByKey.TOTAL_LABOUR}`;
      } else if (row.key === "CONTROLLABLE_PROFIT") {
        formulaStr = `E${rowIndexByKey.GROSS_PROFIT}-E${rowIndexByKey.TOTAL_LABOUR}-E${rowIndexByKey.TOTAL_OPEX}`;
      } else if (row.key === "EBITDA") {
        formulaStr = `E${rowIndexByKey.CONTROLLABLE_PROFIT}-E${rowIndexByKey.TOTAL_OCCUPANCY}`;
      } else if (row.key === "NET_PROFIT") {
        formulaStr = `E${rowIndexByKey.EBITDA}-E${rowIndexByKey.TOTAL_BELOW}`;
      }

      pnlAoA.push([
        row.label,
        "",
        row.type === "KPI" ? "Key Performance Metric" : "Section Subtotal",
        "",
        { f: formulaStr },
        { f: `IF($E$${netTurnoverRow}=0, 0, E${excelRow}/$E$${netTurnoverRow})` }
      ]);

      const kind = row.type === "FINAL" ? "FINAL" : (row.type === "KPI" ? "KPI" : "SUBTOTAL");
      pnlRowStyles.push({ rIdx, kind });
      sectionStartRow = null;
    }
  });

  const wsPnl = XLSX.utils.aoa_to_sheet(pnlAoA);
  wsPnl["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } }
  ];
  styleRange(wsPnl, 0, 0, 0, 5, XLS_STYLES.title);
  styleRange(wsPnl, 1, 0, 1, 5, XLS_STYLES.subtitle);
  styleRange(wsPnl, 3, 0, 3, 2, XLS_STYLES.tableHeader);
  styleRange(wsPnl, 3, 3, 3, 5, XLS_STYLES.tableHeaderRight);

  pnlRowStyles.forEach(({ rIdx, kind }) => {
    if (kind === "HEADER") {
      wsPnl["!merges"].push({ s: { r: rIdx, c: 0 }, e: { r: rIdx, c: 5 } });
      styleRange(wsPnl, rIdx, 0, rIdx, 5, XLS_STYLES.secHeader);
    } else if (kind === "DATA") {
      styleRange(wsPnl, rIdx, 0, rIdx, 0, XLS_STYLES.dataText);
      styleRange(wsPnl, rIdx, 1, rIdx, 1, XLS_STYLES.dataCenter);
      styleRange(wsPnl, rIdx, 2, rIdx, 2, XLS_STYLES.dataText);
      styleRange(wsPnl, rIdx, 3, rIdx, 3, XLS_STYLES.dataCenter);
      styleRange(wsPnl, rIdx, 4, rIdx, 4, XLS_STYLES.dataZar);
      styleRange(wsPnl, rIdx, 5, rIdx, 5, XLS_STYLES.dataPct);
    } else if (kind === "KPI") {
      styleRange(wsPnl, rIdx, 0, rIdx, 3, XLS_STYLES.kpiText);
      styleRange(wsPnl, rIdx, 4, rIdx, 4, XLS_STYLES.kpiZar);
      styleRange(wsPnl, rIdx, 5, rIdx, 5, XLS_STYLES.kpiPct);
    } else if (kind === "FINAL") {
      styleRange(wsPnl, rIdx, 0, rIdx, 3, XLS_STYLES.finalText);
      styleRange(wsPnl, rIdx, 4, rIdx, 4, XLS_STYLES.finalZar);
      styleRange(wsPnl, rIdx, 5, rIdx, 5, XLS_STYLES.finalPct);
    } else {
      styleRange(wsPnl, rIdx, 0, rIdx, 3, XLS_STYLES.subtotalText);
      styleRange(wsPnl, rIdx, 4, rIdx, 4, XLS_STYLES.subtotalZar);
      styleRange(wsPnl, rIdx, 5, rIdx, 5, XLS_STYLES.subtotalPct);
    }
  });

  wsPnl["!cols"] = [
    { wch: 46 },
    { wch: 11 },
    { wch: 24 },
    { wch: 10 },
    { wch: 18 },
    { wch: 14 }
  ];
  wsPnl["!rows"] = [{ hpt: 26 }, { hpt: 19 }, { hpt: 10 }, { hpt: 22 }];
  XLSX.utils.book_append_sheet(wb, wsPnl, "2026_Income_Statement");

  // ==========================================================================
  // SHEET 2: Vendor_Mapping_Audit
  // ==========================================================================
  const auditAoA = [
    ["SABINO CANYON SPUR — VENDOR MAPPING & RECLASSIFICATION AUDIT", "", "", "", "", "", "", "", ""],
    [`Report: ${activeReport.name} | Total Effective Lines: ${effectiveAudit.length} | Generated: ${generatedDate}`, "", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", "", ""],
    ["Audit ID", "Orig Section", "CSV Row", "Vendor / Line Description", "Amount (ZAR)", "2026 GL Code", "2026 Account Name", "Audit Status", "Audit Notes"]
  ];

  effectiveAudit.forEach(item => {
    const acc = ACCOUNT_MAP[item.code];
    auditAoA.push([
      item.id,
      item.origSection,
      item.csvRow,
      item.vendor,
      item.amount,
      item.code,
      acc ? acc.name : (item.code === "EXCLUDE" ? "Excluded from P&L" : item.code),
      item.status,
      item.note
    ]);
  });

  const wsAudit = XLSX.utils.aoa_to_sheet(auditAoA);
  wsAudit["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 8 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 8 } }
  ];
  styleRange(wsAudit, 0, 0, 0, 8, XLS_STYLES.title);
  styleRange(wsAudit, 1, 0, 1, 8, XLS_STYLES.subtitle);
  styleRange(wsAudit, 3, 0, 3, 3, XLS_STYLES.tableHeader);
  styleRange(wsAudit, 3, 4, 3, 4, XLS_STYLES.tableHeaderRight);
  styleRange(wsAudit, 3, 5, 3, 8, XLS_STYLES.tableHeader);

  for (let r = 4; r < auditAoA.length; r++) {
    styleRange(wsAudit, r, 0, r, 3, XLS_STYLES.dataText);
    styleRange(wsAudit, r, 4, r, 4, XLS_STYLES.dataZar);
    styleRange(wsAudit, r, 5, r, 5, XLS_STYLES.dataCenter);
    styleRange(wsAudit, r, 6, r, 8, XLS_STYLES.dataText);
  }

  wsAudit["!cols"] = [
    { wch: 13 },
    { wch: 14 },
    { wch: 10 },
    { wch: 36 },
    { wch: 16 },
    { wch: 13 },
    { wch: 36 },
    { wch: 26 },
    { wch: 44 }
  ];
  wsAudit["!rows"] = [{ hpt: 26 }, { hpt: 19 }, { hpt: 10 }, { hpt: 22 }];
  XLSX.utils.book_append_sheet(wb, wsAudit, "Vendor_Mapping_Audit");

  // ==========================================================================
  // SHEET 3: Raw_vs_2026_Comparison (Cashbook Reconciliation Bridge)
  // ==========================================================================
  const npbtExcelRow = rowIndexByKey.NET_PROFIT || 5;
  const pilotAdj = fin.pilotActive
    ? Math.round((fin.pilotTurnover - fin.pilotCogs - fin.pilotBaseRent) * 100) / 100
    : 0;

  const bridgeAoA = [
    ["SABINO CANYON SPUR — CASHBOOK TO 2026 P&L RECONCILIATION BRIDGE", "", ""],
    [`Report: ${activeReport.name} | Generated: ${generatedDate}`, "", ""],
    ["", "", ""],
    ["Reconciliation Component", "Amount (ZAR)", "Accounting Explanation"],
    ["Source Report Cash Inflows (Income)", fin.rawInflows, "Total raw Income column inflows from source file"],
    ["Source Report Cash Outflows (All Expense Columns)", fin.rawOutflows, "Total raw COGS, OPEX, NonOPEX, Labour & Debit Orders outflows"],
    ["Source Report Net Cash Surplus (Inflows - Outflows)", { f: "B5-B6" }, "Actual net cash movement in source management report"],
    ["", "", ""],
    ["Net Profit Before Tax (2026 Income Statement)", { f: `2026_Income_Statement!E${npbtExcelRow}` }, "Bottom-line operating profit from Sheet 1"],
    ["Less: SARS VAT Control Payments / Refunds (BS-VAT)", { f: `-SUMIFS(Vendor_Mapping_Audit!$E$5:$E$${auditLastRow}, Vendor_Mapping_Audit!$F$5:$F$${auditLastRow}, "BS-VAT")` }, "Balance Sheet VAT control movements removed from P&L"],
    ["Less: Capital Expenditure & Fit-Out (BS-CAP)", { f: `-SUMIFS(Vendor_Mapping_Audit!$E$5:$E$${auditLastRow}, Vendor_Mapping_Audit!$F$5:$F$${auditLastRow}, "BS-CAP")` }, "Balance Sheet capital assets removed from P&L"],
    ["Less: Loan Repayments & Shareholder Accounts (BS-LOAN)", { f: `-SUMIFS(Vendor_Mapping_Audit!$E$5:$E$${auditLastRow}, Vendor_Mapping_Audit!$F$5:$F$${auditLastRow}, "BS-LOAN")` }, "Balance Sheet loan & shareholder movements removed from P&L"],
    [
      fin.pilotActive
        ? "Adjustment: Pilot POS Override & Non-P&L Excluded Lines"
        : "Adjustment: Non-P&L & Contra Excluded Lines",
      fin.excludedNetCashAdj - pilotAdj,
      fin.pilotActive
        ? "Reconciles Pilot POS Excl. VAT Turnover/COGS/7% Rent back to cashbook entries"
        : "Inter-account transfers, contra entries & excluded items"
    ],
    ["Reconciled Cashbook Net Surplus", { f: "SUM(B9:B13)" }, "Must equal Row 7 Source Report Net Cash Surplus"],
    ["Unreconciled Bridge Difference", { f: "ROUND(B14-B7, 2)" }, "R 0.00 confirms 100% mathematical reconciliation"]
  ];

  const wsBridge = XLSX.utils.aoa_to_sheet(bridgeAoA);
  wsBridge["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 2 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 2 } }
  ];
  styleRange(wsBridge, 0, 0, 0, 2, XLS_STYLES.title);
  styleRange(wsBridge, 1, 0, 1, 2, XLS_STYLES.subtitle);
  styleRange(wsBridge, 3, 0, 3, 0, XLS_STYLES.tableHeader);
  styleRange(wsBridge, 3, 1, 3, 1, XLS_STYLES.tableHeaderRight);
  styleRange(wsBridge, 3, 2, 3, 2, XLS_STYLES.tableHeader);

  for (let r = 4; r < bridgeAoA.length; r++) {
    if (r === 7) continue;
    const isSub = r === 6 || r === 8;
    const isFinal = r === 13 || r === 14;
    styleRange(wsBridge, r, 0, r, 0, isFinal ? XLS_STYLES.finalText : (isSub ? XLS_STYLES.subtotalText : XLS_STYLES.dataText));
    styleRange(wsBridge, r, 1, r, 1, isFinal ? XLS_STYLES.finalZar : (isSub ? XLS_STYLES.subtotalZar : XLS_STYLES.dataZar));
    styleRange(wsBridge, r, 2, r, 2, isFinal ? XLS_STYLES.finalText : (isSub ? XLS_STYLES.subtotalText : XLS_STYLES.dataText));
  }

  wsBridge["!cols"] = [{ wch: 48 }, { wch: 18 }, { wch: 52 }];
  wsBridge["!rows"] = [{ hpt: 26 }, { hpt: 19 }, { hpt: 10 }, { hpt: 22 }];
  XLSX.utils.book_append_sheet(wb, wsBridge, "Raw_vs_2026_Comparison");

  // ==========================================================================
  // SHEET 4: 2026_COA_Reference
  // ==========================================================================
  const coaAoA = [
    ["SABINO CANYON SPUR — 2026 USAR CHART OF ACCOUNTS REFERENCE", "", "", "", ""],
    [`Generated: ${generatedDate}`, "", "", "", ""],
    ["", "", "", "", ""],
    ["GL Code", "2026 Account Name", "Section / Group", "VAT Status", "Auto-Mapping Keywords"]
  ];

  COA.forEach(row => {
    if (!row.code) return;
    coaAoA.push([
      row.code,
      row.name,
      row.group,
      row.vatable ? "Vatable (15%)" : "Non-VAT",
      row.keywords || ""
    ]);
  });

  const wsCoa = XLSX.utils.aoa_to_sheet(coaAoA);
  wsCoa["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 4 } }
  ];
  styleRange(wsCoa, 0, 0, 0, 4, XLS_STYLES.title);
  styleRange(wsCoa, 1, 0, 1, 4, XLS_STYLES.subtitle);
  styleRange(wsCoa, 3, 0, 3, 4, XLS_STYLES.tableHeader);

  for (let r = 4; r < coaAoA.length; r++) {
    styleRange(wsCoa, r, 0, r, 0, XLS_STYLES.dataCenter);
    styleRange(wsCoa, r, 1, r, 4, XLS_STYLES.dataText);
  }

  wsCoa["!cols"] = [{ wch: 12 }, { wch: 46 }, { wch: 24 }, { wch: 16 }, { wch: 58 }];
  wsCoa["!rows"] = [{ hpt: 26 }, { hpt: 19 }, { hpt: 10 }, { hpt: 22 }];
  XLSX.utils.book_append_sheet(wb, wsCoa, "2026_COA_Reference");

  const safePeriod = (activeReport.period || "2026").replace(/[^0-9A-Za-z_-]/g, "_");
  XLSX.writeFile(wb, `Sabino_Canyon_Spur_2026_PnL_${safePeriod}.xlsx`);
  showToast("Exported Spur 2026 Excel Workbook with live formulas");
}

// ============================================================================
// 8B. SPUR-STYLED PDF EXPORT (SINGLE-MONTH & MULTI-MONTH MoM)
// ============================================================================
function exportStatementPdf(mode) {
  const isMom = mode === "MOM";
  const generatedDate = new Date().toLocaleDateString("en-ZA", {
    year: "numeric",
    month: "short",
    day: "2-digit"
  });

  const win = window.open("", "_blank");
  if (!win) {
    alert("Pop-up blocked by browser. Please allow pop-ups for this site to print/save PDF.");
    return;
  }

  let reportTitle = "SABINO CANYON SPUR — 2026 USAR INCOME STATEMENT";
  let subLine = `Generated: ${generatedDate}`;
  let tableHeadHtml = "";
  let tableBodyHtml = "";

  if (!isMom) {
    const fin = computeFinancials();
    if (!fin) return;

    const subValues = {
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
      NET_PROFIT: fin.netProfitBeforeTax
    };

    tableHeadHtml = `<tr>
      <th style="width:46%;">Account Description</th>
      <th style="width:10%; text-align:center;">GL Code</th>
      <th style="width:20%;">Group</th>
      <th class="num" style="width:14%;">Amount (ZAR)</th>
      <th class="num" style="width:10%;">%</th>
    </tr>`;

    let pendingHeader = null;
    COA.forEach(row => {
      if (isPnlExcludedSection(row)) return;
      if (row.type === "HEADER") {
        pendingHeader = row;
        return;
      }
      if (row.code) {
        if (fin.pilotActive && (row.sec === "REV" || row.sec === "COGS") && row.code !== "4010" && row.code !== "5010") {
          return;
        }
        const amt = fin.accTotals[row.code] || 0;
        const cnt = fin.accCounts[row.code] || 0;
        if (Math.abs(amt) < 0.005 && cnt === 0) return;

        if (pendingHeader) {
          tableBodyHtml += `<tr class="sec"><td colspan="5">${escapeHtml(pendingHeader.label)}</td></tr>`;
          pendingHeader = null;
        }
        tableBodyHtml += `<tr>
          <td>${escapeHtml(row.name)}</td>
          <td style="text-align:center;">${escapeHtml(row.code)}</td>
          <td>${escapeHtml(row.group)}</td>
          <td class="num">${fmtZar(amt)}</td>
          <td class="num">${fmtPct(amt, fin.netTurnover)}</td>
        </tr>`;
      } else {
        pendingHeader = null;
        const val = subValues[row.key] || 0;
        const cls = row.type === "FINAL" ? "final" : (row.type === "KPI" ? "kpi" : "sub");
        tableBodyHtml += `<tr class="${cls}">
          <td>${escapeHtml(row.label)}</td>
          <td style="text-align:center;">&mdash;</td>
          <td>${row.type === "KPI" ? "KPI Metric" : "Subtotal"}</td>
          <td class="num">${fmtZar(val)}</td>
          <td class="num">${fmtPct(val, fin.netTurnover)}</td>
        </tr>`;
      }
    });
  } else {
    reportTitle = "SABINO CANYON SPUR — MONTH-OVER-MONTH INCOME STATEMENT";
    const slots = getMomCycleSlots();
    const resolvedCols = slots.map(s => resolveMomColumnData(s.period));
    const populatedIndices = [];
    resolvedCols.forEach((c, i) => { if (c.hasData && c.fin) populatedIndices.push(i); });

    const hasVarianceCols = populatedIndices.length >= 2;
    const latestIdx = hasVarianceCols ? populatedIndices[populatedIndices.length - 1] : -1;
    const prevIdx = hasVarianceCols ? populatedIndices[populatedIndices.length - 2] : -1;
    const colSubtotals = resolvedCols.map(c => getMomSubtotalMap(c.fin));
    const rowSeq = buildMomRowSequence();
    const totalCols = 2 + slots.length * 2 + (hasVarianceCols ? 2 : 0);

    tableHeadHtml = `<tr>
      <th>Account Description</th>
      <th style="text-align:center;">GL</th>`;
    slots.forEach(s => {
      tableHeadHtml += `<th class="num">${escapeHtml(s.shortLabel)} ZAR</th><th class="num">%</th>`;
    });
    if (hasVarianceCols) {
      tableHeadHtml += `<th class="num">Var ZAR</th><th class="num">Var %</th>`;
    }
    tableHeadHtml += `</tr>`;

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
          tableBodyHtml += `<tr class="sec"><td colspan="${totalCols}">${escapeHtml(pendingHeader.label)}</td></tr>`;
          pendingHeader = null;
        }

        tableBodyHtml += `<tr>
          <td>${escapeHtml(row.name)}</td>
          <td style="text-align:center;">${escapeHtml(row.code)}</td>`;
        resolvedCols.forEach((col, i) => {
          if (!col.hasData || !col.fin) {
            tableBodyHtml += `<td class="num">&mdash;</td><td class="num">&mdash;</td>`;
          } else {
            tableBodyHtml += `<td class="num">${fmtZar(vals[i])}</td><td class="num">${fmtPct(vals[i], col.fin.netTurnover)}</td>`;
          }
        });
        if (hasVarianceCols) {
          const diff = vals[latestIdx] - vals[prevIdx];
          const pctVar = Math.abs(vals[prevIdx]) >= 0.005 ? ((diff / Math.abs(vals[prevIdx])) * 100).toFixed(1) + "%" : (Math.abs(vals[latestIdx]) >= 0.005 ? "New" : "0.0%");
          tableBodyHtml += `<td class="num">${fmtZar(diff)}</td><td class="num">${pctVar}</td>`;
        }
        tableBodyHtml += `</tr>`;
      } else {
        pendingHeader = null;
        const cls = row.type === "FINAL" ? "final" : (row.type === "KPI" ? "kpi" : "sub");
        tableBodyHtml += `<tr class="${cls}">
          <td>${escapeHtml(row.label)}</td>
          <td style="text-align:center;">&mdash;</td>`;
        resolvedCols.forEach((col, i) => {
          if (!col.hasData || !col.fin) {
            tableBodyHtml += `<td class="num">&mdash;</td><td class="num">&mdash;</td>`;
          } else {
            const v = colSubtotals[i][row.key] || 0;
            tableBodyHtml += `<td class="num">${fmtZar(v)}</td><td class="num">${fmtPct(v, col.fin.netTurnover)}</td>`;
          }
        });
        if (hasVarianceCols) {
          const diff = (colSubtotals[latestIdx][row.key] || 0) - (colSubtotals[prevIdx][row.key] || 0);
          const prevV = colSubtotals[prevIdx][row.key] || 0;
          const pctVar = Math.abs(prevV) >= 0.005 ? ((diff / Math.abs(prevV)) * 100).toFixed(1) + "%" : "0.0%";
          tableBodyHtml += `<td class="num">${fmtZar(diff)}</td><td class="num">${pctVar}</td>`;
        }
        tableBodyHtml += `</tr>`;
      }
    });
  }

  const pageOrientation = isMom ? "landscape" : "portrait";
  const pdfHtml = `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(reportTitle)}</title>
    <style>
      @page { size: A4 ${pageOrientation}; margin: 11mm; }
      body { font-family: Calibri, Arial, sans-serif; color: #111827; margin: 0; font-size: ${isMom ? "8.5pt" : "9.5pt"}; }
      .banner { background: #8B1E24; color: #fff; padding: 10px 14px; border-radius: 4px 4px 0 0; }
      .banner h1 { margin: 0; font-size: 13pt; letter-spacing: 0.3px; }
      .subline { background: #F3F4F6; color: #374151; padding: 5px 14px; font-size: 8.5pt; border-bottom: 2px solid #8B1E24; margin-bottom: 8px; }
      table { width: 100%; border-collapse: collapse; }
      th { background: #1F2937; color: #fff; text-align: left; padding: 5px 6px; font-size: ${isMom ? "8pt" : "8.8pt"}; }
      td { padding: 4px 6px; border-bottom: 1px solid #E5E7EB; }
      .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
      tr.sec td { background: #FEE2E2; color: #7F1D1D; font-weight: bold; border-top: 1px solid #FCA5A5; border-bottom: 1px solid #FCA5A5; }
      tr.sub td { background: #F3F4F6; font-weight: bold; border-top: 1px solid #9CA3AF; border-bottom: 1px solid #9CA3AF; }
      tr.kpi td { background: #EFF6FF; color: #1E3A8A; font-weight: bold; border-top: 1px solid #93C5FD; border-bottom: 1px solid #93C5FD; }
      tr.final td { background: #DCFCE7; color: #14532D; font-weight: bold; border-top: 1px solid #16A34A; border-bottom: 2px double #16A34A; }
    </style>
  </head>
  <body>
    <div class="banner"><h1>${escapeHtml(reportTitle)}</h1></div>
    <div class="subline">${escapeHtml(subLine)}</div>
    <table>
      <thead>${tableHeadHtml}</thead>
      <tbody>${tableBodyHtml}</tbody>
    </table>
    <script>
      window.onload = function() {
        setTimeout(function() { window.print(); }, 250);
      };
    </script>
  </body>
  </html>`;

  win.document.open();
  win.document.write(pdfHtml);
  win.document.close();
}

// ============================================================================
// 8C. CSV / XLSX FILE UPLOAD PARSERS, QUICKBOOKS BATCH PROMPT & EVENT WIRING
// ============================================================================
function parseCsvTextToGrid(csvText) {
  if (typeof XLSX !== "undefined") {
    const wb = XLSX.read(csvText, { type: "string" });
    const firstSheet = wb.Sheets[wb.SheetNames[0]];
    return XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" });
  }
  return String(csvText || "")
    .split(/\r?\n/)
    .map(line => line.split(","));
}

function handleUploadedFile(file) {
  if (!file) return;
  const ext = file.name.split(".").pop().toLowerCase();
  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      let grid;
      if (ext === "xlsx" || ext === "xls") {
        if (typeof XLSX === "undefined") {
          throw new Error("Excel parser library is still loading. Please try again.");
        }
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        grid = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
      } else {
        grid = parseCsvTextToGrid(e.target.result);
      }

      const rep = parse2DGridToReport(grid, file.name);
      activeReport = sanitizeReport(rep);
      expandedAccounts.clear();
      autoSaveActiveState();
      renderAll();
      showToast(`Loaded "${file.name}" (${activeReport.items.length} audit lines)`);
    } catch (err) {
      alert("Error reading file: " + (err && err.message ? err.message : err));
    }
  };

  if (ext === "xlsx" || ext === "xls") reader.readAsArrayBuffer(file);
  else reader.readAsText(file);
}

window.showQbVendorBatchPrompt = function(item, chosenCode) {
  if (!activeReport || !item || !item.vendor || item.isVarianceRow || item.isManualLine) return;
  const targetKey = normKey(item.vendor);
  if (!targetKey) return;

  const matchingSiblings = activeReport.items.filter(x =>
    x.id !== item.id &&
    !x.isVarianceRow &&
    normKey(x.vendor) === targetKey &&
    x.code !== chosenCode
  );
  if (matchingSiblings.length === 0) return;

  let bar = document.getElementById("qbBatchRulePrompt");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "qbBatchRulePrompt";
    bar.style.cssText = "position:fixed; bottom:62px; left:50%; transform:translateX(-50%); background:#1e293b; color:#fff; padding:10px 16px; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.22); z-index:9998; display:flex; align-items:center; gap:12px; font-size:13px; max-width:92vw;";
    document.body.appendChild(bar);
  }

  const acc = ACCOUNT_MAP[chosenCode];
  bar.innerHTML = `
    <span>Apply <strong>${escapeHtml(chosenCode)} (${escapeHtml(acc ? acc.name : chosenCode)})</strong> to ${matchingSiblings.length} other "${escapeHtml(item.vendor)}" line(s) in this report?</span>
    <button type="button" id="btnApplyBatchSibling" class="btn btn-primary btn-sm">Apply to All (${matchingSiblings.length})</button>
    <button type="button" id="btnDismissBatchSibling" class="btn btn-sm" style="background:transparent; color:#cbd5e1; border-color:#475569;">Dismiss</button>
  `;
  bar.style.display = "flex";

  document.getElementById("btnApplyBatchSibling").onclick = () => {
    matchingSiblings.forEach(sib => {
      sib.code = chosenCode;
      sib.autoMatched = true;
      sib.confirmedReview = true;
      sib.manualOverride = true;
      sib.note = `Batch-applied vendor mapping → ${chosenCode} (${acc ? acc.name : chosenCode})`;
    });
    bar.style.display = "none";
    autoSaveActiveState();
    renderAll();
    showToast(`Updated ${matchingSiblings.length} matching line(s) to ${chosenCode}`);
  };

  document.getElementById("btnDismissBatchSibling").onclick = () => {
    bar.style.display = "none";
  };
};

function wireAppEventListeners() {
  // Navigation Tabs
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchToTab(btn.dataset.tab));
  });

  // CSV / XLSX File Upload
  const fileInput = document.getElementById("csvFileInput");
  if (fileInput) {
    fileInput.addEventListener("change", e => {
      if (e.target.files && e.target.files[0]) {
        handleUploadedFile(e.target.files[0]);
        e.target.value = "";
      }
    });
  }

  // Load Sample CSV
  const btnSample = document.getElementById("btnLoadSample");
  if (btnSample) {
    btnSample.addEventListener("click", () => {
      const grid = parseCsvTextToGrid(SAMPLE_CSV_DATA);
      activeReport = sanitizeReport(parse2DGridToReport(grid, "Sample_Spur_Management_Report_2026-11.csv"));
      expandedAccounts.clear();
      autoSaveActiveState();
      renderAll();
      showToast("Loaded built-in sample management report");
    });
  }

  // Report Period Selector
  const periodInput = document.getElementById("reportPeriodInput");
  if (periodInput) {
    periodInput.addEventListener("change", () => {
      if (!activeReport || !periodInput.value) return;
      activeReport.period = periodInput.value;
      sanitizeReport(activeReport);
      autoSaveActiveState();
      renderAll();
      showToast(`Report period set to ${activeReport.period}`);
    });
  }

  // Save Snapshot
  const btnSaveSnap = document.getElementById("btnSaveSnapshot");
  if (btnSaveSnap) {
    btnSaveSnap.addEventListener("click", () => {
      if (!activeReport) return;
      const defaultName = activeReport.name || `Spur_PnL_${activeReport.period || "2026"}`;
      const chosenName = prompt("Enter a name for this saved monthly snapshot:", defaultName);
      if (chosenName === null) return;
      const cleanName = chosenName.trim() || defaultName;
      if (!activeReport.id) activeReport.id = "rep_" + Date.now();
      activeReport.name = cleanName;
      activeReport.savedAt = new Date().toISOString();
      savedSnapshots[activeReport.id] = JSON.parse(JSON.stringify(activeReport));
      persistSnapshots();
      autoSaveActiveState();
      renderAll();
      showToast(`Saved snapshot "${cleanName}"`);
    });
  }

  // Load Saved Snapshot
  const snapSelect = document.getElementById("savedReportsSelect");
  if (snapSelect) {
    snapSelect.addEventListener("change", () => {
      const id = snapSelect.value;
      if (!id || !savedSnapshots[id]) return;
      activeReport = sanitizeReport(JSON.parse(JSON.stringify(savedSnapshots[id])));
      localStorage.setItem(LS_KEYS.ACTIVE_ID, id);
      expandedAccounts.clear();
      autoSaveActiveState();
      renderAll();
      showToast(`Loaded snapshot "${activeReport.name}"`);
    });
  }

  // Delete Saved Snapshot
  const btnDelSnap = document.getElementById("btnDeleteSnapshot");
  if (btnDelSnap) {
    btnDelSnap.addEventListener("click", () => {
      const id = snapSelect ? snapSelect.value : "";
      if (!id || !savedSnapshots[id]) {
        showToast("Select a saved snapshot from the dropdown first");
        return;
      }
      const snapName = savedSnapshots[id].name;
      if (!confirm(`Delete saved snapshot "${snapName}"?`)) return;
      delete savedSnapshots[id];
      localStorage.removeItem(LS_KEYS.ACTIVE_ID);
      persistSnapshots();
      renderAll();
      showToast(`Deleted snapshot "${snapName}"`);
    });
  }

  // Pilot POS Mode & Inputs
  const chkPilot = document.getElementById("chkPilotMode");
  const inpPilotRev = document.getElementById("pilotTurnoverInput");
  const inpPilotCogs = document.getElementById("pilotCogsInput");

  if (chkPilot) {
    chkPilot.addEventListener("change", () => {
      if (!activeReport) return;
      activeReport.pilotMode = chkPilot.checked;
      autoSaveActiveState();
      renderAll();
      showToast(chkPilot.checked ? "Pilot POS Mode enabled (Excl. VAT + 7% Base Rent)" : "Pilot POS Mode disabled");
    });
  }

  const syncPilotNumbers = () => {
    if (!activeReport) return;
    const revParsed = parseUserAmount(inpPilotRev ? inpPilotRev.value : "0");
    const cogsParsed = parseUserAmount(inpPilotCogs ? inpPilotCogs.value : "0");
    activeReport.pilotTurnoverExVat = revParsed === null ? 0 : revParsed;
    activeReport.pilotCogsExVat = cogsParsed === null ? 0 : cogsParsed;
    autoSaveActiveState();
    renderAll();
  };

  if (inpPilotRev) inpPilotRev.addEventListener("change", syncPilotNumbers);
  if (inpPilotCogs) inpPilotCogs.addEventListener("change", syncPilotNumbers);

  // Tab 1 Controls
  const chkHideZero = document.getElementById("chkHideZero");
  if (chkHideZero) {
    chkHideZero.addEventListener("change", () => renderPnlTab(computeFinancials()));
  }

  const btnExpandAll = document.getElementById("btnExpandAll");
  if (btnExpandAll) {
    btnExpandAll.addEventListener("click", () => {
      COA.forEach(r => { if (r.code && !isPnlExcludedSection(r)) expandedAccounts.add(r.code); });
      renderPnlTab(computeFinancials());
    });
  }

  const btnCollapseAll = document.getElementById("btnCollapseAll");
  if (btnCollapseAll) {
    btnCollapseAll.addEventListener("click", () => {
      expandedAccounts.clear();
      renderPnlTab(computeFinancials());
    });
  }

  // Tab 2 Controls
  ["auditSearch", "auditSectionFilter", "auditStatusFilter"].forEach(elId => {
    const el = document.getElementById(elId);
    if (el) {
      el.addEventListener(el.tagName === "INPUT" ? "input" : "change", () => {
        renderAuditTab(computeFinancials());
      });
    }
  });

  const btnAddLine = document.getElementById("btnAddAuditLine");
  if (btnAddLine) btnAddLine.addEventListener("click", openAddLineModal);

  // Tab 3 (MoM) Controls
  ["momCycleSelect", "momStartYearSelect"].forEach(elId => {
    const el = document.getElementById(elId);
    if (el) el.addEventListener("change", renderMomTab);
  });

  const btnResetMom = document.getElementById("btnResetMomOverrides");
  if (btnResetMom) {
    btnResetMom.addEventListener("click", () => {
      momSlotOverrides = {};
      persistMomOverrides();
      renderMomTab();
      showToast("Reset Month-over-Month column assignments to Auto");
    });
  }

  const btnExportMomXlsx = document.getElementById("btnExportMomExcel");
  if (btnExportMomXlsx) btnExportMomXlsx.addEventListener("click", exportMomWorkbook);

  const btnExportMomPdf = document.getElementById("btnExportMomPdf");
  if (btnExportMomPdf) btnExportMomPdf.addEventListener("click", () => exportStatementPdf("MOM"));

  // Tab 4 (COA) Controls
  ["coaSearch", "coaSectionFilter"].forEach(elId => {
    const el = document.getElementById(elId);
    if (el) {
      el.addEventListener(el.tagName === "INPUT" ? "input" : "change", () => {
        renderCoaTab(computeFinancials());
      });
    }
  });

  // Top Bar Exports & Rules Modal
  const btnExportExcel = document.getElementById("btnExportExcel");
  if (btnExportExcel) btnExportExcel.addEventListener("click", exportCleanExcel);

  const btnExportPdf = document.getElementById("btnExportPdf");
  if (btnExportPdf) btnExportPdf.addEventListener("click", () => exportStatementPdf("SINGLE"));

  const btnManageRules = document.getElementById("btnManageRules");
  if (btnManageRules) {
    btnManageRules.addEventListener("click", () => {
      renderRulesModalTable();
      document.getElementById("rulesModalBackdrop").classList.add("open");
    });
  }

  const btnCloseRules = document.getElementById("btnCloseRulesModal");
  if (btnCloseRules) {
    btnCloseRules.addEventListener("click", () => {
      document.getElementById("rulesModalBackdrop").classList.remove("open");
    });
  }

  const btnExportRules = document.getElementById("btnExportRules");
  if (btnExportRules) {
    btnExportRules.addEventListener("click", () => {
      const payload = JSON.stringify({ customRules, splitTemplates }, null, 2);
      downloadBlob(new Blob([payload], { type: "application/json" }), "sabino_spur_2026_rules_backup.json");
      showToast("Exported vendor rules & split templates JSON");
    });
  }

  const importRulesInput = document.getElementById("importRulesInput");
  if (importRulesInput) {
    importRulesInput.addEventListener("change", e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (parsed.customRules) Object.assign(customRules, parsed.customRules);
          if (parsed.splitTemplates) Object.assign(splitTemplates, parsed.splitTemplates);
          persistRules();
          persistSplitTemplates();
          renderRulesModalTable();
          renderAll();
          showToast("Imported vendor rules & split templates");
        } catch (err) {
          alert("Invalid rules JSON file.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });
  }

  const btnClearRules = document.getElementById("btnClearRules");
  if (btnClearRules) {
    btnClearRules.addEventListener("click", () => {
      if (!confirm("Clear ALL saved custom vendor rules and split templates?")) return;
      customRules = {};
      splitTemplates = {};
      persistRules();
      persistSplitTemplates();
      renderRulesModalTable();
      renderAll();
      showToast("Cleared all custom vendor rules & split templates");
    });
  }

  // Split Modal Controls
  const btnLoadTpl = document.getElementById("btnLoadSplitTemplate");
  if (btnLoadTpl) {
    btnLoadTpl.addEventListener("click", () => {
      const selId = document.getElementById("splitTemplateSelect")?.value;
      if (!selId) {
        showToast("Select a template from the dropdown first");
        return;
      }
      applyTemplateToDraft(selId);
    });
  }

  const btnDelTpl = document.getElementById("btnDeleteSplitTemplate");
  if (btnDelTpl) {
    btnDelTpl.addEventListener("click", () => {
      const selId = document.getElementById("splitTemplateSelect")?.value;
      if (!selId || !splitTemplates[selId]) return;
      const name = splitTemplates[selId].name;
      if (!confirm(`Delete split template "${name}"?`)) return;
      delete splitTemplates[selId];
      persistSplitTemplates();
      renderSplitTemplatesDropdown("");
      renderAuditTab(computeFinancials());
      showToast(`Deleted template "${name}"`);
    });
  }

  const btnSaveTpl = document.getElementById("btnSaveSplitTemplate");
  if (btnSaveTpl) btnSaveTpl.addEventListener("click", saveCurrentSplitAsTemplate);

  const btnAddSplitRow = document.getElementById("btnAddSplitRow");
  if (btnAddSplitRow) {
    btnAddSplitRow.addEventListener("click", () => {
      const parent = activeReport.items.find(x => x.id === activeSplitParentId);
      splitDraftRows.push({
        vendor: parent ? `${parent.vendor} — Part ${splitDraftRows.length + 1}` : `Part ${splitDraftRows.length + 1}`,
        amount: 0,
        code: "7480"
      });
      renderSplitModal();
    });
  }

  const btnApplySplit = document.getElementById("btnApplySplit");
  if (btnApplySplit) btnApplySplit.addEventListener("click", applySplitModal);

  const btnCloseSplit = document.getElementById("btnCloseSplitModal");
  if (btnCloseSplit) {
    btnCloseSplit.addEventListener("click", () => {
      document.getElementById("splitModalBackdrop").classList.remove("open");
      activeSplitParentId = null;
    });
  }

  // Add Manual Line Modal Controls
  const btnConfirmAdd = document.getElementById("btnConfirmAddLine");
  if (btnConfirmAdd) btnConfirmAdd.addEventListener("click", confirmAddNewLine);

  const btnCloseAdd = document.getElementById("btnCloseAddLineModal");
  if (btnCloseAdd) {
    btnCloseAdd.addEventListener("click", () => {
      document.getElementById("addLineModalBackdrop").classList.remove("open");
    });
  }
}

// ============================================================================
// 8D. INITIALIZATION ENTRYPOINT
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  loadStorage();
  updateRuleBadge();
  renderSnapshotDropdown();
  wireAppEventListeners();

  let restored = null;
  try {
    const draftRaw = localStorage.getItem(LS_KEYS.WORKING_DRAFT);
    if (draftRaw) {
      restored = JSON.parse(draftRaw);
    } else {
      const activeId = localStorage.getItem(LS_KEYS.ACTIVE_ID);
      if (activeId && savedSnapshots[activeId]) {
        restored = JSON.parse(JSON.stringify(savedSnapshots[activeId]));
      }
    }
  } catch (e) {
    console.warn("Could not restore previous session", e);
  }

  if (restored && Array.isArray(restored.items) && restored.items.length > 0) {
    activeReport = sanitizeReport(restored);
  } else {
    const grid = parseCsvTextToGrid(SAMPLE_CSV_DATA);
    activeReport = sanitizeReport(parse2DGridToReport(grid, "Sample_Spur_Management_Report_2026-11.csv"));
    autoSaveActiveState();
  }

  renderAll();
});
