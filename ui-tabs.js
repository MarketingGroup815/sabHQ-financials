// ============================================================================
// 5. QUICKBOOKS UI RENDERING (KPIS, P&L DRILL-DOWN, VENDOR AUDIT, COA & MODALS)
// ============================================================================
window.switchToTab = function(tabId) {
  document.querySelectorAll(".tab-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === tabId);
  });
  document.querySelectorAll(".tab-panel").forEach(p => {
    p.classList.toggle("active", p.id === tabId);
  });
};

window.jumpToReviewAudit = function() {
  switchToTab("tab-audit");
  const statusFilter = document.getElementById("auditStatusFilter");
  if (statusFilter) {
    statusFilter.value = "NEEDS_REVIEW";
    renderAuditTab(computeFinancials());
  }
};

function renderAll() {
  const fin = computeFinancials();
  if (!fin) return;

  // Header metadata & period sync
  const metaEl = document.getElementById("activeReportMeta");
  if (metaEl) {
    const periodText = activeReport.period ? `Period: ${activeReport.period}` : "Working Draft";
    const coaTag = (typeof isNewCoaPeriod === "function" && !isNewCoaPeriod(activeReport.period))
      ? "Pre-Nov 2026 COA"
      : "2026 USAR COA";
    const statusText = Math.abs(fin.reconDiff) < 0.01
      ? "Cashbook Reconciled (R 0.00 Diff)"
      : `Cashbook Variance: ${fmtZar(fin.reconDiff)}`;
    metaEl.textContent = `${activeReport.name} • ${periodText} • ${coaTag} • ${statusText}`;
  }

  const periodInput = document.getElementById("reportPeriodInput");
  if (periodInput && activeReport.period) {
    periodInput.value = activeReport.period;
  }

  // Sync Pilot POS & 7% Base Rent Bar
  const chkPilot = document.getElementById("chkPilotMode");
  const inpPilotRev = document.getElementById("pilotTurnoverInput");
  const inpPilotCogs = document.getElementById("pilotCogsInput");
  const rentPreviewEl = document.getElementById("pilotRentPreview");

  if (chkPilot) chkPilot.checked = Boolean(activeReport.pilotMode);
  if (inpPilotRev && document.activeElement !== inpPilotRev) {
    inpPilotRev.value = Number(activeReport.pilotTurnoverExVat || 0).toFixed(2);
  }
  if (inpPilotCogs && document.activeElement !== inpPilotCogs) {
    inpPilotCogs.value = Number(activeReport.pilotCogsExVat || 0).toFixed(2);
  }
  if (rentPreviewEl) {
    const calcRent = Math.round(Number(activeReport.pilotTurnoverExVat || 0) * 0.07 * 100) / 100;
    rentPreviewEl.textContent = activeReport.pilotMode
      ? `Pilot Active • Base Rent (8010 @ 7%): ${fmtZar(calcRent)}`
      : `Base Rent (8010) auto-calculates at 7.0% (${fmtZar(calcRent)}) when Pilot Mode is ON`;
  }

  // Update Tab 2 Needs Review Badge
  const reviewCount = activeReport.items.filter(i =>
    !i.confirmedReview &&
    !(typeof isItemSuppressedByPilot === "function" && isItemSuppressedByPilot(activeReport, i)) &&
    /Needs Review|Audit Flag/i.test(i._status || "")
  ).length;
  const reviewBadge = document.getElementById("auditReviewCountBadge");
  if (reviewBadge) {
    reviewBadge.textContent = reviewCount;
    reviewBadge.className = reviewCount === 0 ? "badge badge-green" : "badge badge-amber";
  }

  renderKpiCards(fin, reviewCount);
  renderPnlTab(fin);
  renderAuditTab(fin);
  if (typeof renderMomTab === "function") renderMomTab();
  renderCoaTab(fin);
}

function renderKpiCards(fin, reviewCount) {
  const grid = document.getElementById("kpiGrid");
  if (!grid) return;

  const npbtColor = fin.netProfitBeforeTax >= 0 ? "var(--qb-green-hover)" : "var(--qb-red)";
  const gpPct = fmtPct(fin.grossProfit, fin.netTurnover);
  const primePct = fmtPct(fin.primeCost, fin.netTurnover);
  const ebitdaPct = fmtPct(fin.ebitda, fin.netTurnover);
  const npbtPct = fmtPct(fin.netProfitBeforeTax, fin.netTurnover);

  grid.innerHTML = `
    <div class="kpi-card">
      <div class="kpi-title">Net Turnover (4000–4999)</div>
      <div class="kpi-value">${fmtZar(fin.netTurnover)}</div>
      <div class="kpi-sub">${fin.pilotActive ? "Pilot POS Turnover (Excl. VAT)" : "Cashbook Inflows"}</div>
    </div>
    <div class="kpi-card blue">
      <div class="kpi-title">Gross Profit (GP)</div>
      <div class="kpi-value">${fmtZar(fin.grossProfit)}</div>
      <div class="kpi-sub">${gpPct} Margin &bull; COGS ${fmtPct(fin.totalCogs, fin.netTurnover)}</div>
    </div>
    <div class="kpi-card amber">
      <div class="kpi-title">Prime Cost (COGS + Labour)</div>
      <div class="kpi-value">${fmtZar(fin.primeCost)}</div>
      <div class="kpi-sub">${primePct} of Turnover &bull; Labour ${fmtPct(fin.totalLabour, fin.netTurnover)}</div>
    </div>
    <div class="kpi-card blue">
      <div class="kpi-title">EBITDA</div>
      <div class="kpi-value">${fmtZar(fin.ebitda)}</div>
      <div class="kpi-sub">${ebitdaPct} Operating Cash Flow</div>
    </div>
    <div class="kpi-card ${fin.netProfitBeforeTax >= 0 ? "" : "red"}">
      <div class="kpi-title">Net Profit Before Tax</div>
      <div class="kpi-value" style="color:${npbtColor};">${fmtZar(fin.netProfitBeforeTax)}</div>
      <div class="kpi-sub">${npbtPct} of Turnover</div>
    </div>
    <div class="kpi-card ${reviewCount > 0 ? "amber" : ""}" style="cursor:pointer;" onclick="jumpToReviewAudit()" title="Click to open Vendor Mapping Audit">
      <div class="kpi-title">Items Needing Review</div>
      <div class="kpi-value" style="color:${reviewCount > 0 ? "var(--qb-amber)" : "var(--qb-green-hover)"};">${reviewCount}</div>
      <div class="kpi-sub">${reviewCount === 0 ? "All transactions verified" : "Click to review & approve"}</div>
    </div>
  `;
}

function buildAccountOptionsHtml(selectedCode) {
  const groups = [];
  let currentGroup = null;

  COA.forEach(row => {
    if (row.type === "HEADER") {
      const cleanLabel = String(row.label || "").replace(/^\d+\.\s*/, "").trim();
      currentGroup = { label: cleanLabel, items: [] };
      groups.push(currentGroup);
    } else if (row.code) {
      if (!currentGroup) {
        currentGroup = { label: "General Ledger Accounts", items: [] };
        groups.push(currentGroup);
      }
      currentGroup.items.push(row);
    }
  });

  return groups.map(g => {
    const opts = g.items.map(r => {
      const sel = r.code === selectedCode ? "selected" : "";
      const label = r.code === "EXCLUDE"
        ? "EXCLUDE — Exclude from P&L"
        : `${r.code} — ${escapeHtml(r.name)}`;
      return `<option value="${escapeAttr(r.code)}" ${sel}>${label}</option>`;
    }).join("");
    return `<optgroup label="${escapeAttr(g.label)}">${opts}</optgroup>`;
  }).join("");
}

function isPnlExcludedSection(row) {
  if (!row) return false;
  if (row.sec === "BS" || row.type === "CASH" || row.key === "NET_CASH") return true;
  if (row.code === "EXCLUDE" || (row.code && row.code.startsWith("BS-"))) return true;
  if (row.type === "HEADER" && /BALANCE SHEET|EXCLUDED ITEMS/i.test(row.label || "")) return true;
  return false;
}

function renderPnlTab(fin) {
  const tbody = document.getElementById("pnlTableBody");
  if (!tbody) return;

  const hideZeroEl = document.getElementById("chkHideZero");
  const hideZero = hideZeroEl ? Boolean(hideZeroEl.checked) : true;

  const subEl = document.getElementById("pnlSubtitle");
  if (subEl) {
    subEl.textContent = fin.pilotActive
      ? "Pilot POS Mode Active (Manual Excl. VAT Turnover & COGS + 7.0% Base Rent) • Balance Sheet & Excluded lines removed"
      : "2026 Spur USAR Income Statement • Balance Sheet VAT, CapEx, Loans & Excluded lines removed";
  }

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

  let html = "";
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
      const vendors = fin.accVendors[row.code] || [];
      const cnt = vendors.length;

      if (hideZero && Math.abs(amt) < 0.005 && cnt === 0) return;

      if (pendingHeader) {
        html += `<tr class="sec-header"><td colspan="5">${escapeHtml(pendingHeader.label)}</td></tr>`;
        pendingHeader = null;
      }

      const isExpanded = expandedAccounts.has(row.code);

      let drilldownHtml = "";
      if (isExpanded && vendors.length > 0) {
        const sorted = [...vendors].sort((a, b) => b.amount - a.amount);
        drilldownHtml = `<div onclick="event.stopPropagation()" style="margin-top:8px; padding:8px 10px; background:#f8fafc; border:1px solid #d4d7dc; border-radius:6px; display:flex; flex-direction:column; gap:6px;">` +
          sorted.map(v => {
            const isPilotRow = v.id === "PILOT-REV" || v.id === "PILOT-COGS" || v.id === "PILOT-RENT";
            const ctrl = isPilotRow
              ? `<span class="badge badge-blue">Pilot POS Auto-Entry</span>`
              : `<select style="max-width:260px; padding:3px 6px; font-size:12px;"
                  onclick="event.stopPropagation()"
                  onchange="event.stopPropagation(); onChangeItemCode('${escapeAttr(v.id)}', this.value)">
                  ${buildAccountOptionsHtml(v.code)}
                </select>`;
            return `<div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; font-size:12px; border-bottom:1px solid #e5e7eb; padding-bottom:4px;">
              <span>${escapeHtml(v.vendor)} &mdash; <strong>${fmtZar(v.amount)}</strong></span>
              ${ctrl}
            </div>`;
          }).join("") +
        `</div>`;
      }

      html += `<tr style="cursor:pointer;" onclick="toggleExpandAccount('${escapeAttr(row.code)}')" title="Click to inspect or reclassify transactions in ${escapeAttr(row.code)}">
        <td>
          <div style="font-weight:600; color:var(--qb-text);">
            ${escapeHtml(row.name)}
            <span style="color:var(--qb-green-hover); font-size:11.5px; font-weight:700; margin-left:6px;">(${cnt} ${cnt === 1 ? "entry" : "entries"} ${isExpanded ? "▾" : "▸"})</span>
          </div>
          ${drilldownHtml}
        </td>
        <td><span class="badge badge-gray">${escapeHtml(row.code)}</span></td>
        <td style="color:var(--qb-text-secondary); font-size:12px;">${escapeHtml(row.group)}</td>
        <td class="num" style="font-weight:600;">${fmtZar(amt)}</td>
        <td class="num" style="color:var(--qb-text-secondary);">${fmtPct(amt, fin.netTurnover)}</td>
      </tr>`;
    } else {
      pendingHeader = null;

      const val = subValues[row.key] || 0;
      const cls = row.type === "FINAL"
        ? "final-row"
        : (row.type === "KPI" ? "kpi-row" : "subtotal-row");

      html += `<tr class="${cls}">
        <td>${escapeHtml(row.label)}</td>
        <td>&mdash;</td>
        <td>${row.type === "KPI" ? "Key Performance Metric" : "Section Subtotal"}</td>
        <td class="num">${fmtZar(val)}</td>
        <td class="num">${fmtPct(val, fin.netTurnover)}</td>
      </tr>`;
    }
  });

  tbody.innerHTML = html;
  renderBridgeTable(fin);
}

function renderBridgeTable(fin) {
  const bridgeBody = document.getElementById("bridgeTableBody");
  if (!bridgeBody) return;

  const pilotAdj = fin.pilotActive
    ? (fin.pilotTurnover - fin.pilotCogs - (fin.pilotBaseRent || 0))
    : 0;

  const rows = [
    {
      label: "Net Profit Before Tax (2026 P&L)",
      val: fin.netProfitBeforeTax,
      driver: "Bottom-line operating profit from 2026 Income Statement above",
      cls: "subtotal-row"
    },
    {
      label: "Less: SARS VAT Control Payments / Refunds (BS-VAT)",
      val: -fin.bsVat,
      driver: "Balance Sheet VAT settlement removed from P&L expenses",
      cls: ""
    },
    {
      label: "Less: Capital Expenditure & Fit-Out (BS-CAP)",
      val: -fin.bsCap,
      driver: "Balance Sheet fixed asset additions removed from P&L",
      cls: ""
    },
    {
      label: "Less: Loan Repayments & Shareholder Accounts (BS-LOAN)",
      val: -fin.bsLoan,
      driver: "Balance Sheet loan and shareholder movements removed from P&L",
      cls: ""
    },
    {
      label: fin.pilotActive
        ? "Adjustment: Pilot POS Override & Non-P&L Excluded Lines"
        : "Adjustment: Non-P&L & Contra Excluded Lines",
      val: fin.excludedNetCashAdj - pilotAdj,
      driver: fin.pilotActive
        ? "Reconciles Pilot POS Excl. VAT Turnover/COGS/7% Rent back to cashbook entries"
        : "Inter-account transfers, contra entries & excluded items",
      cls: ""
    },
    {
      label: "Reconciled Cashbook Net Surplus",
      val: fin.netCashSurplus,
      driver: `Matches source report cash inflows (${fmtZar(fin.rawInflows)}) minus outflows (${fmtZar(fin.rawOutflows)})`,
      cls: "final-row"
    }
  ];

  bridgeBody.innerHTML = rows.map(r => `
    <tr class="${r.cls}">
      <td>${escapeHtml(r.label)}</td>
      <td class="num">${fmtZar(r.val)}</td>
      <td style="font-size:12px; color:var(--qb-text-secondary);">${escapeHtml(r.driver)}</td>
    </tr>
  `).join("");
}

window.toggleExpandAccount = function(code) {
  if (expandedAccounts.has(code)) expandedAccounts.delete(code);
  else expandedAccounts.add(code);
  renderPnlTab(computeFinancials());
};

window.confirmReviewItemWithSuggestedGl = function(item, selEl) {
  if (!item) return;
  const chosenCode = selEl && selEl.value ? selEl.value : item.code;
  if (!chosenCode) return;

  item.code = chosenCode;
  item.autoMatched = true;
  item.confirmedReview = true;
  item.manualOverride = true;

  const acc = ACCOUNT_MAP[chosenCode];
  const baseNote = chosenCode === "EXCLUDE"
    ? "Confirmed & excluded from P&L"
    : `Confirmed mapping → ${chosenCode} (${acc ? acc.name : chosenCode})`;
  item.note = isItemAmountEdited(item)
    ? `${baseNote} | [Amount edited from ${fmtZar(item.originalAmount)} to ${fmtZar(item.amount)}]`
    : baseNote;

  const allowNewCoaRule = typeof isNewCoaPeriod !== "function" || isNewCoaPeriod(activeReport.period);
  if (allowNewCoaRule && !item.isVarianceRow && !item.isSplitChild && !item.isManualLine && item.vendor) {
    const vKey = normKey(item.vendor);
    if (vKey) {
      customRules[vKey] = {
        vendor: item.vendor,
        code: chosenCode,
        confirmed: true,
        note: baseNote
      };
      persistRules();
    }
  }

  autoSaveActiveState();
  renderAll();
  if (typeof showQbVendorBatchPrompt === "function") {
    showQbVendorBatchPrompt(item, chosenCode);
  }
  showToast(`Confirmed "${item.vendor}" → ${chosenCode}${acc ? " (" + acc.name + ")" : ""}`);
};

function renderAuditTab(fin) {
  const tbody = document.getElementById("auditTableBody");
  if (!tbody) return;

  const q = (document.getElementById("auditSearch")?.value || "").trim().toLowerCase();
  const secFilter = document.getElementById("auditSectionFilter")?.value || "ALL";
  const statusFilter = document.getElementById("auditStatusFilter")?.value || "ALL";

  const filtered = activeReport.items.filter(item => {
    const suppressed = typeof isItemSuppressedByPilot === "function" && isItemSuppressedByPilot(activeReport, item);
    const isNeedsReview = !item.confirmedReview && !suppressed && /Needs Review|Audit Flag/i.test(item._status || "");
    const isExcluded = suppressed || item.code === "EXCLUDE" || (item.code && item.code.startsWith("BS-")) || /Excluded/i.test(item._status || "");

    if (secFilter !== "ALL" && item.origSection !== secFilter) return false;
    if (statusFilter === "NEEDS_REVIEW" && !isNeedsReview) return false;
    if (statusFilter === "RECLASSIFIED" && !/Reclassified/i.test(item._status || "")) return false;
    if (statusFilter === "RETAINED" && !/Retained|Confirmed|Manual Override|Batch Rule/i.test(item._status || "")) return false;
    if (statusFilter === "EXCLUDED" && !isExcluded) return false;
    if (statusFilter === "SPLIT" && !item.isSplitChild) return false;

    if (q) {
      const accName = ACCOUNT_MAP[item.code] ? ACCOUNT_MAP[item.code].name.toLowerCase() : "";
      const hay = `${item.id} ${item.vendor} ${item.code} ${accName} ${item.note} ${item.amount}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filteredSum = filtered.reduce((s, x) => s + x.amount, 0);
  const stripEl = document.getElementById("auditSummaryStrip");
  if (stripEl) {
    stripEl.textContent = `Showing ${filtered.length} of ${activeReport.items.length} lines • Filtered Total: ${fmtZar(filteredSum)}`;
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--qb-text-muted);">No transactions match your current filter.</td></tr>`;
    return;
  }

  let html = "";
  filtered.forEach(item => {
    const edited = isItemAmountEdited(item);
    const matchingTpl = findTemplateForVendor(item.vendor);
    const isPilotSuppressed = typeof isItemSuppressedByPilot === "function" && isItemSuppressedByPilot(activeReport, item);
    const isNeedsReview = !item.confirmedReview && !isPilotSuppressed && /Needs Review|Audit Flag/i.test(item._status || "");

    let badgeCls = "badge-green";
    if (/Variance/i.test(item._status || "")) badgeCls = "badge-red";
    else if (isPilotSuppressed || item.code === "EXCLUDE" || (item.code && item.code.startsWith("BS-"))) badgeCls = "badge-gray";
    else if (isNeedsReview) badgeCls = "badge-amber";
    else if (/Reclassified|Manual|Batch/i.test(item._status || "") || edited) badgeCls = "badge-blue";

    const revertHtml = edited
      ? `<div style="font-size:11px; color:var(--qb-amber); margin-top:2px;">
           Orig: ${fmtZar(item.originalAmount)}
           <button type="button" class="btn btn-sm" style="padding:1px 5px; font-size:10px; margin-left:4px;" title="Revert to original amount" onclick="resetItemAmount('${escapeAttr(item.id)}')">&#8634;</button>
         </div>`
      : "";

    const displayNote = isPilotSuppressed
      ? "Replaced by Pilot POS (Select a different GL code here to override)"
      : item.note;

    const effectiveSelectCode = isPilotSuppressed ? "EXCLUDE" : item.code;

    const approveBtnHtml = isNeedsReview
      ? `<button type="button" class="btn-approve-review" title="Confirm suggested GL account & remove from Needs Review"
           onclick="confirmReviewItemWithSuggestedGl(activeReport.items.find(x => x.id === '${escapeAttr(item.id)}'), this.parentElement.querySelector('select'))"
           style="flex:0 0 auto; width:28px; height:28px; border-radius:6px; border:1.5px solid #16a34a; background:#dcfce7; color:#15803d; font-weight:800; font-size:15px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center;">&#10003;</button>`
      : "";

    html += `<tr data-item-id="${escapeAttr(item.id)}" style="${isPilotSuppressed ? "opacity:0.82; background:#f9fafb;" : ""}">
      <td style="font-family:monospace; font-size:12px; color:var(--qb-text-secondary);">${escapeHtml(item.id)}</td>
      <td><span class="badge badge-gray">${escapeHtml(item.origSection)}</span></td>
      <td style="font-family:monospace; font-size:12px; color:var(--qb-text-muted);">${escapeHtml(String(item.csvRow))}</td>
      <td>
        <div style="font-weight:600; color:var(--qb-text);">${escapeHtml(item.vendor)}</div>
        <div style="font-size:11.5px; color:var(--qb-text-muted); margin-top:2px;">${escapeHtml(displayNote)}</div>
      </td>
      <td class="num">
        <input
          type="text"
          inputmode="decimal"
          class="audit-amt-input"
          data-item-id="${escapeAttr(item.id)}"
          value="${item.amount.toFixed(2)}"
          onfocus="this.select()"
          onchange="onChangeItemAmount('${escapeAttr(item.id)}', this.value, false)"
          onkeydown="onAmountKeyDown(event, '${escapeAttr(item.id)}')"
        />
        ${revertHtml}
      </td>
      <td>
        <div style="display:flex; align-items:center; gap:6px;">
          <select style="flex:1; min-width:0; max-width:265px;" onchange="onChangeItemCode('${escapeAttr(item.id)}', this.value)">
            ${buildAccountOptionsHtml(effectiveSelectCode)}
          </select>
          ${approveBtnHtml}
        </div>
      </td>
      <td><span class="badge ${badgeCls}">${escapeHtml(item._status || "Mapped")}</span></td>
      <td style="white-space:nowrap;">
        <button type="button" class="btn btn-sm" style="${matchingTpl ? "border-color:var(--qb-amber); color:#92400e; background:var(--qb-amber-soft);" : ""}" onclick="openSplitModal('${escapeAttr(item.id)}')">${matchingTpl ? "Split ★" : "Split"}</button>
        <button type="button" class="btn btn-danger-outline btn-sm" style="margin-left:4px;" onclick="deleteAuditLine('${escapeAttr(item.id)}')">Del</button>
      </td>
    </tr>`;
  });

  tbody.innerHTML = html;
}

function parseUserAmount(rawStr) {
  let s = String(rawStr === undefined || rawStr === null ? "" : rawStr).trim();
  if (s === "") return 0;
  let isNeg = false;
  if (/^\(.*\)$/.test(s)) {
    isNeg = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/[R$\s,]/g, "");
  if (s === "" || s === "-" || s === "+") return 0;
  const num = Number(s);
  if (!isFinite(num) || isNaN(num)) return null;
  const signed = isNeg ? -Math.abs(num) : num;
  return Math.round(signed * 100) / 100;
}

function stripEditSuffix(note) {
  return String(note || "").replace(/\s*\|\s*\[Amount edited from .*?\]$/, "");
}

window.onChangeItemAmount = function(itemId, rawValue, advanceNext) {
  const item = activeReport.items.find(x => x.id === itemId);
  if (!item) return;

  const parsed = parseUserAmount(rawValue);
  if (parsed === null) {
    showToast("Invalid amount entered — reverted to previous value");
    renderAuditTab(computeFinancials());
    return;
  }

  const changed = Math.abs(parsed - item.amount) >= 0.005;
  item.amount = parsed;

  const baseNote = stripEditSuffix(item.note);
  if (isItemAmountEdited(item)) {
    item.note = `${baseNote} | [Amount edited from ${fmtZar(item.originalAmount)} to ${fmtZar(item.amount)}]`;
  } else {
    item.note = baseNote;
  }

  autoSaveActiveState();
  renderAll();

  if (changed) {
    showToast(`Updated "${item.vendor}" amount to ${fmtZar(item.amount)}`);
  }

  if (advanceNext) {
    const inputs = Array.from(document.querySelectorAll("#auditTableBody .audit-amt-input"));
    const idx = inputs.findIndex(inp => inp.dataset.itemId === itemId);
    if (idx >= 0 && idx + 1 < inputs.length) {
      inputs[idx + 1].focus();
      inputs[idx + 1].select();
    }
  }
};

window.onAmountKeyDown = function(e, itemId) {
  if (e.key === "Enter") {
    e.preventDefault();
    onChangeItemAmount(itemId, e.target.value, true);
  } else if (e.key === "Escape") {
    e.preventDefault();
    const item = activeReport.items.find(x => x.id === itemId);
    if (item) e.target.value = item.amount.toFixed(2);
    e.target.blur();
  }
};

window.resetItemAmount = function(itemId) {
  const item = activeReport.items.find(x => x.id === itemId);
  if (!item) return;
  item.amount = item.originalAmount;
  item.note = stripEditSuffix(item.note);
  autoSaveActiveState();
  renderAll();
  showToast(`Reverted "${item.vendor}" to ${fmtZar(item.originalAmount)}`);
};

window.onChangeItemCode = function(itemId, newCode) {
  const item = activeReport.items.find(x => x.id === itemId);
  if (!item) return;
  item.code = newCode;
  item.autoMatched = true;
  item.manualOverride = true;
  item.confirmedReview = true;

  const acc = ACCOUNT_MAP[newCode];
  const baseNote = newCode === "EXCLUDE"
    ? "Manually excluded from P&L & saved to browser storage"
    : `Manually assigned to ${newCode} (${acc ? acc.name : newCode}) & saved to browser storage`;
  item.note = isItemAmountEdited(item)
    ? `${baseNote} | [Amount edited from ${fmtZar(item.originalAmount)} to ${fmtZar(item.amount)}]`
    : baseNote;

  const allowNewCoaRule = typeof isNewCoaPeriod !== "function" || isNewCoaPeriod(activeReport.period);
  if (allowNewCoaRule && !item.isVarianceRow && !item.isSplitChild && !item.isManualLine && item.vendor) {
    const vKey = normKey(item.vendor);
    if (vKey) {
      customRules[vKey] = {
        vendor: item.vendor,
        code: newCode,
        confirmed: true,
        note: baseNote
      };
      persistRules();
    }
  }

  autoSaveActiveState();
  renderAll();
  if (typeof showQbVendorBatchPrompt === "function") {
    showQbVendorBatchPrompt(item, newCode);
  }
  showToast(`Mapped "${item.vendor}" → ${newCode} (${acc ? acc.name : newCode})`);
};

window.deleteAuditLine = function(itemId) {
  const idx = activeReport.items.findIndex(x => x.id === itemId);
  if (idx < 0) return;
  const item = activeReport.items[idx];
  if (!confirm(`Delete audit line "${item.vendor}" (${fmtZar(item.amount)})?`)) return;
  activeReport.items.splice(idx, 1);
  autoSaveActiveState();
  renderAll();
  showToast(`Deleted "${item.vendor}"`);
};

// ============================================================================
// 5B. SPLIT LINE, RECURRING SPLIT TEMPLATES & ADD MANUAL LINE MODALS
// ============================================================================
function renderSplitTemplatesDropdown(selectedTplId) {
  const sel = document.getElementById("splitTemplateSelect");
  if (!sel) return;
  const all = Object.values(splitTemplates).sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  if (all.length === 0) {
    sel.innerHTML = `<option value="">-- No saved split templates yet --</option>`;
    return;
  }
  sel.innerHTML = `<option value="">-- Select a saved split template (${all.length}) --</option>` + all.map(tpl => {
    const modeTag = tpl.mode === "PCT" ? "% Ratio" : "Fixed ZAR";
    const selected = tpl.id === selectedTplId ? "selected" : "";
    return `<option value="${escapeAttr(tpl.id)}" ${selected}>${escapeHtml(tpl.name)} (${tpl.rows.length} lines, ${modeTag})</option>`;
  }).join("");
}

function applyTemplateToDraft(tplId) {
  const parent = activeReport.items.find(x => x.id === activeSplitParentId);
  const tpl = splitTemplates[tplId];
  if (!parent || !tpl) return;

  const applyNewCoa = typeof isNewCoaPeriod !== "function" || isNewCoaPeriod(activeReport.period);
  splitDraftRows = computeRowsFromTemplate(tpl, parent.vendor, parent.amount, applyNewCoa);
  const hintEl = document.getElementById("splitTemplateLoadedHint");
  if (hintEl) hintEl.textContent = `Loaded template: ${tpl.name}`;
  renderSplitModal();
}

window.openSplitModal = function(itemId) {
  const parent = activeReport.items.find(x => x.id === itemId);
  if (!parent) return;
  activeSplitParentId = itemId;

  const matchedTpl = findTemplateForVendor(parent.vendor);
  renderSplitTemplatesDropdown(matchedTpl ? matchedTpl.id : "");

  const subEl = document.getElementById("splitModalSubtitle");
  if (subEl) subEl.textContent = `${parent.id} • ${parent.vendor} • Original Amount: ${fmtZar(parent.amount)}`;

  const nameInput = document.getElementById("splitNewTemplateName");
  if (nameInput) nameInput.value = matchedTpl ? matchedTpl.name : `${parent.vendor} Split`;

  const hintEl = document.getElementById("splitTemplateLoadedHint");
  const applyNewCoa = typeof isNewCoaPeriod !== "function" || isNewCoaPeriod(activeReport.period);
  if (matchedTpl) {
    splitDraftRows = computeRowsFromTemplate(matchedTpl, parent.vendor, parent.amount, applyNewCoa);
    if (hintEl) hintEl.textContent = `Auto-loaded saved template: ${matchedTpl.name}`;
  } else {
    if (hintEl) hintEl.textContent = "";
    const suggestedSecondCode = parent.code === "8010" ? "7230" : (parent.code === "7230" ? "7210" : "7210");
    splitDraftRows = [
      {
        vendor: `${parent.vendor} — Part 1`,
        amount: parent.amount,
        code: parent.code === "EXCLUDE" ? "8010" : parent.code
      },
      {
        vendor: `${parent.vendor} — Part 2`,
        amount: 0,
        code: suggestedSecondCode
      }
    ];
  }

  renderSplitModal();
  document.getElementById("splitModalBackdrop").classList.add("open");
};

function renderSplitModal() {
  const parent = activeReport.items.find(x => x.id === activeSplitParentId);
  if (!parent) return;

  const allocated = Math.round(splitDraftRows.reduce((s, r) => s + (Number(r.amount) || 0), 0) * 100) / 100;
  const remaining = Math.round((parent.amount - allocated) * 100) / 100;
  const isBalanced = Math.abs(remaining) < 0.005;

  const checkEl = document.getElementById("splitTotalCheck");
  if (checkEl) {
    checkEl.innerHTML = isBalanced
      ? `<span style="color:var(--qb-green-hover);">Balanced: ${fmtZar(allocated)} of ${fmtZar(parent.amount)} (R 0.00 remaining)</span>`
      : `<span style="color:var(--qb-amber);">Allocated: ${fmtZar(allocated)} / ${fmtZar(parent.amount)} &bull; Remaining: ${fmtZar(remaining)}</span>`;
  }

  const tbody = document.getElementById("splitRowsBody");
  if (!tbody) return;
  tbody.innerHTML = splitDraftRows.map((row, idx) => `
    <tr>
      <td>
        <input type="text" style="width:100%;" value="${escapeHtml(row.vendor)}"
          oninput="updateSplitDraftField(${idx}, 'vendor', this.value)" />
      </td>
      <td>
        <input type="text" inputmode="decimal" class="audit-amt-input" style="width:125px;" value="${Number(row.amount || 0).toFixed(2)}"
          onfocus="this.select()"
          onchange="updateSplitDraftAmount(${idx}, this.value)" />
      </td>
      <td>
        <select style="width:100%;" onchange="updateSplitDraftField(${idx}, 'code', this.value)">
          ${buildAccountOptionsHtml(row.code)}
        </select>
      </td>
      <td style="white-space:nowrap;">
        <button type="button" class="btn btn-sm" title="Assign remaining balance" onclick="fillSplitRemainder(${idx})">Fill</button>
        ${splitDraftRows.length > 2 ? `<button type="button" class="btn btn-danger-outline btn-sm" style="margin-left:3px;" onclick="removeSplitSubRow(${idx})">&times;</button>` : ""}
      </td>
    </tr>
  `).join("");
}

window.updateSplitDraftField = function(idx, field, val) {
  if (!splitDraftRows[idx]) return;
  splitDraftRows[idx][field] = val;
};

window.updateSplitDraftAmount = function(idx, rawVal) {
  if (!splitDraftRows[idx]) return;
  const parsed = parseUserAmount(rawVal);
  splitDraftRows[idx].amount = parsed === null ? 0 : parsed;
  renderSplitModal();
};

window.fillSplitRemainder = function(idx) {
  const parent = activeReport.items.find(x => x.id === activeSplitParentId);
  if (!parent || !splitDraftRows[idx]) return;
  const othersSum = splitDraftRows.reduce((s, r, i) => i === idx ? s : s + (Number(r.amount) || 0), 0);
  splitDraftRows[idx].amount = Math.round((parent.amount - othersSum) * 100) / 100;
  renderSplitModal();
};

window.removeSplitSubRow = function(idx) {
  if (splitDraftRows.length <= 2) return;
  splitDraftRows.splice(idx, 1);
  renderSplitModal();
};

function saveCurrentSplitAsTemplate() {
  const parent = activeReport.items.find(x => x.id === activeSplitParentId);
  if (!parent) return;

  const tplName = (document.getElementById("splitNewTemplateName")?.value || "").trim();
  if (!tplName) {
    alert("Please enter a Template Name before saving.");
    return;
  }

  const validRows = splitDraftRows.filter(r => String(r.vendor || "").trim() !== "");
  if (validRows.length < 2) {
    alert("A split template requires at least 2 split lines.");
    return;
  }

  const vendorKey = normKey(parent.vendor);
  const totalDraft = validRows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const parentPrefixRegex = new RegExp(`^${parent.vendor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[—\\-]\\s*`, "i");

  const tplRows = validRows.map(r => {
    const rawDesc = String(r.vendor).trim();
    const cleanSuffix = rawDesc.replace(parentPrefixRegex, "").trim();
    const amt = Math.round((Number(r.amount) || 0) * 100) / 100;
    const pct = Math.abs(totalDraft) > 0.005
      ? Number(((amt / totalDraft) * 100).toFixed(4))
      : Number((100 / validRows.length).toFixed(4));
    return {
      suffix: cleanSuffix || rawDesc,
      code: r.code,
      amount: amt,
      pct
    };
  });

  const existing = Object.values(splitTemplates).find(t =>
    (vendorKey && t.vendorKey === vendorKey) || normKey(t.name) === normKey(tplName)
  );
  const tplId = existing ? existing.id : ("tpl_" + Date.now());

  splitTemplates[tplId] = {
    id: tplId,
    name: tplName,
    vendorKey,
    autoApplyOnUpload: true,
    mode: "FIXED",
    createdAt: new Date().toISOString(),
    rows: tplRows
  };

  persistSplitTemplates();
  renderSplitTemplatesDropdown(tplId);
  const hintEl = document.getElementById("splitTemplateLoadedHint");
  if (hintEl) hintEl.textContent = `Saved template: ${tplName}`;
  renderAuditTab(computeFinancials());
  showToast(`Saved split template "${tplName}"`);
}

function applySplitModal() {
  const parentIdx = activeReport.items.findIndex(x => x.id === activeSplitParentId);
  if (parentIdx < 0) return;
  const parent = activeReport.items[parentIdx];

  const validRows = splitDraftRows.filter(r => String(r.vendor || "").trim() !== "");
  if (validRows.length === 0) {
    alert("Please enter at least one split description.");
    return;
  }

  const allocated = Math.round(validRows.reduce((s, r) => s + (Number(r.amount) || 0), 0) * 100) / 100;
  const remaining = Math.round((parent.amount - allocated) * 100) / 100;
  if (Math.abs(remaining) >= 0.005) {
    alert(`Split lines must equal the original transaction amount (${fmtZar(parent.amount)}). Current allocated total is ${fmtZar(allocated)} (Remaining: ${fmtZar(remaining)}). Use the "Fill" button to balance.`);
    return;
  }

  const baseId = parent.id.replace(/[a-z]+$/i, "");
  const existingIds = new Set(activeReport.items.map(x => x.id));
  const newItems = validRows.map((r, i) => {
    const suffix = String.fromCharCode(97 + i);
    let candidateId = `${baseId}${suffix}`;
    if (existingIds.has(candidateId) && candidateId !== parent.id) {
      candidateId = `${baseId}${suffix}_${Date.now().toString().slice(-4)}${i}`;
    }
    existingIds.add(candidateId);
    const amt = Math.round((Number(r.amount) || 0) * 100) / 100;
    const acc = ACCOUNT_MAP[r.code];
    return {
      id: candidateId,
      origSection: parent.origSection,
      csvRow: parent.csvRow,
      vendor: String(r.vendor).trim(),
      amount: amt,
      originalAmount: amt,
      code: r.code,
      note: `Split from ${parent.id} (${parent.vendor}, Orig: ${fmtZar(parent.amount)}) → ${r.code} (${acc ? acc.name : r.code})`,
      autoMatched: true,
      manualOverride: true,
      confirmedReview: true,
      isVarianceRow: false,
      isSplitChild: true
    };
  });

  activeReport.items.splice(parentIdx, 1, ...newItems);
  document.getElementById("splitModalBackdrop").classList.remove("open");
  activeSplitParentId = null;
  autoSaveActiveState();
  renderAll();
  showToast(`Split into ${newItems.length} balanced audit lines`);
}

function openAddLineModal() {
  document.getElementById("addLineCode").innerHTML = buildAccountOptionsHtml("8010");
  document.getElementById("addLineVendor").value = "";
  document.getElementById("addLineAmount").value = "0.00";
  document.getElementById("addLineNote").value = "";
  document.getElementById("addLineModalBackdrop").classList.add("open");
  setTimeout(() => document.getElementById("addLineVendor").focus(), 40);
}

function confirmAddNewLine() {
  const sec = document.getElementById("addLineSection").value;
  const vendor = document.getElementById("addLineVendor").value.trim();
  const amtParsed = parseUserAmount(document.getElementById("addLineAmount").value);
  const code = document.getElementById("addLineCode").value;
  const customNote = document.getElementById("addLineNote").value.trim();

  if (!vendor) {
    alert("Please enter a Vendor / Transaction Description.");
    return;
  }
  if (amtParsed === null) {
    alert("Please enter a valid numeric ZAR amount.");
    return;
  }

  const manualCount = activeReport.items.filter(x => String(x.id).startsWith("ADD-")).length + 1;
  const newId = `ADD-${String(manualCount).padStart(2, "0")}`;
  const acc = ACCOUNT_MAP[code];

  activeReport.items.push({
    id: newId,
    origSection: sec,
    csvRow: "MANUAL",
    vendor,
    amount: amtParsed,
    originalAmount: amtParsed,
    code,
    note: customNote || `Manually added line → ${code} (${acc ? acc.name : code})`,
    autoMatched: true,
    manualOverride: true,
    confirmedReview: true,
    isVarianceRow: false,
    isManualLine: true
  });

  document.getElementById("addLineModalBackdrop").classList.remove("open");
  autoSaveActiveState();
  renderAll();
  showToast(`Added "${vendor}" (${fmtZar(amtParsed)})`);
}

// ============================================================================
// 5C. TAB 3: 2026 CHART OF ACCOUNTS REFERENCE
// ============================================================================
function renderCoaTab(fin) {
  const tbody = document.getElementById("coaTableBody");
  if (!tbody) return;

  const q = (document.getElementById("coaSearch")?.value || "").trim().toLowerCase();
  const secFilter = document.getElementById("coaSectionFilter")?.value || "ALL";

  let visibleCount = 0;
  let html = "";
  let pendingHeader = null;

  COA.forEach(row => {
    if (row.type === "HEADER") {
      pendingHeader = row;
      return;
    }
    if (!row.code) return;
    if (secFilter !== "ALL" && row.sec !== secFilter) return;

    const vatText = row.vatable ? "Vatable (15%)" : "Non-VAT";
    if (q) {
      const hay = `${row.code} ${row.name} ${row.group} ${vatText} ${row.keywords || ""}`.toLowerCase();
      if (!hay.includes(q)) return;
    }

    if (pendingHeader) {
      html += `<tr class="sec-header"><td colspan="6">${escapeHtml(pendingHeader.label)}</td></tr>`;
      pendingHeader = null;
    }

    visibleCount++;
    const activeAmt = fin && fin.accTotals ? (fin.accTotals[row.code] || 0) : 0;
    const vatBadge = row.vatable
      ? `<span class="badge badge-green">Vatable 15%</span>`
      : `<span class="badge badge-gray">Non-VAT</span>`;

    html += `<tr>
      <td><span class="badge badge-gray">${escapeHtml(row.code)}</span></td>
      <td style="font-weight:600;">${escapeHtml(row.name)}</td>
      <td style="color:var(--qb-text-secondary); font-size:12px;">${escapeHtml(row.group)}</td>
      <td>${vatBadge}</td>
      <td class="num" style="font-weight:${Math.abs(activeAmt) >= 0.005 ? "700" : "400"}; color:${Math.abs(activeAmt) >= 0.005 ? "var(--qb-green-hover)" : "var(--qb-text-muted)"};">${fmtZar(activeAmt)}</td>
      <td style="font-size:12px; color:var(--qb-text-muted);">${escapeHtml(row.keywords || "")}</td>
    </tr>`;
  });

  if (visibleCount === 0) {
    html = `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--qb-text-muted);">No GL codes match your filter criteria.</td></tr>`;
  }

  tbody.innerHTML = html;
}

// ============================================================================
// 6. SNAPSHOTS & VENDOR RULES MODAL
// ============================================================================
function renderSnapshotDropdown() {
  const sel = document.getElementById("savedReportsSelect");
  if (!sel) return;
  const keys = Object.keys(savedSnapshots);
  let opts = `<option value="">-- Current Working Draft (${keys.length} saved) --</option>`;
  keys.sort((a, b) => (savedSnapshots[b].period || "").localeCompare(savedSnapshots[a].period || "")).forEach(k => {
    const snap = savedSnapshots[k];
    const selected = activeReport && activeReport.id === snap.id ? "selected" : "";
    const pTag = snap.period ? `[${snap.period}] ` : "";
    opts += `<option value="${escapeAttr(snap.id)}" ${selected}>${escapeHtml(pTag + snap.name)}</option>`;
  });
  sel.innerHTML = opts;
}

function updateRuleBadge() {
  const badge = document.getElementById("ruleCountBadge");
  if (badge) {
    badge.textContent = Object.keys(customRules).length + Object.keys(splitTemplates).length;
  }
}

function renderRulesModalTable() {
  const tbody = document.getElementById("rulesTableBody");
  if (!tbody) return;

  const ruleKeys = Object.keys(customRules).sort();
  const tplList = Object.values(splitTemplates).sort((a, b) => (a.name || "").localeCompare(b.name || ""));

  if (ruleKeys.length === 0 && tplList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--qb-text-muted); padding:22px;">No custom vendor rules or split templates saved yet. Map any vendor in Tab 2 to store a permanent rule.</td></tr>`;
    return;
  }

  let html = "";

  ruleKeys.forEach(k => {
    const r = customRules[k];
    const acc = ACCOUNT_MAP[r.code];
    html += `<tr>
      <td style="font-family:monospace; font-size:12px;">${escapeHtml(k)}</td>
      <td style="font-weight:600;">${escapeHtml(r.vendor || k)}</td>
      <td><span class="badge badge-green">${escapeHtml(r.code)} &mdash; ${acc ? escapeHtml(acc.name) : "Unknown"}</span></td>
      <td style="font-size:12px; color:var(--qb-text-secondary);">${escapeHtml(r.note || "Custom Vendor Rule")}</td>
      <td><button type="button" class="btn btn-danger-outline btn-sm" onclick="deleteCustomRule('${escapeAttr(k)}')">Delete</button></td>
    </tr>`;
  });

  tplList.forEach(tpl => {
    const breakdown = (tpl.rows || []).map(r => `${r.suffix} (${r.code})`).join(", ");
    html += `<tr style="background:#f9fafb;">
      <td style="font-family:monospace; font-size:12px;">${escapeHtml(tpl.vendorKey || "Split Template")}</td>
      <td style="font-weight:600;">[Split Template] ${escapeHtml(tpl.name)}</td>
      <td><span class="badge badge-amber">${(tpl.rows || []).length} Split Lines</span></td>
      <td style="font-size:12px; color:var(--qb-text-secondary);">${escapeHtml(breakdown)}</td>
      <td><button type="button" class="btn btn-danger-outline btn-sm" onclick="deleteSplitTemplateById('${escapeAttr(tpl.id)}')">Delete</button></td>
    </tr>`;
  });

  tbody.innerHTML = html;
}

window.deleteSplitTemplateById = function(tplId) {
  const tpl = splitTemplates[tplId];
  if (!tpl) return;
  delete splitTemplates[tplId];
  persistSplitTemplates();
  renderRulesModalTable();
  renderAuditTab(computeFinancials());
  showToast(`Removed split template "${tpl.name}"`);
};

window.deleteCustomRule = function(key) {
  delete customRules[key];
  persistRules();
  renderRulesModalTable();
  renderCoaTab(computeFinancials());
  showToast(`Removed saved rule for "${key}"`);
};
