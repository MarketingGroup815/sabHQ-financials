// ============================================================================
// 9. UNLOCKED EXCLUDED DROPDOWNS, QB BATCH PROMPTS, REVIEW TICKS & 7% RENT
// ============================================================================
(function installFinancialHooks() {
  if (window.__sabinoFinancialHooksInstalled) return;
  window.__sabinoFinancialHooksInstalled = true;

  function applyPostComputeHooks(fin, rep) {
    if (!fin) return fin;

    // 1. Preserve confirmed & manually overridden rows across renderAll()
    if (rep && Array.isArray(rep.items)) {
      let reviewCount = 0;
      rep.items.forEach(item => {
        if (!item || item.isSplitParent) return;

        const vKey = typeof normKey === "function"
          ? normKey(item.vendor || "")
          : String(item.vendor || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        const savedRule = (typeof customRules === "object" && customRules && vKey) ? customRules[vKey] : null;
        const hasConfirmedRule = Boolean(savedRule && typeof savedRule === "object" && savedRule.confirmed);

        if (item.confirmedReview || hasConfirmedRule) {
          item.confirmedReview = true;
          if (savedRule && savedRule.code && !item.isSplitChild && !item.manualOverride) {
            item.code = savedRule.code;
          }
          if (item.code === "EXCLUDE") {
            item._status = "Excluded (Manual)";
          } else if (!/Split/i.test(item._status || "")) {
            item._status = item.manualOverride ? "Mapped (Manual Override)" : "Mapped (Confirmed)";
          }
        } else if (item.manualOverride) {
          if (item.code === "EXCLUDE") {
            item._status = "Excluded (Manual)";
          } else if (!/Split/i.test(item._status || "")) {
            item._status = "Mapped (Manual Override)";
          }
        }

        const suppressed = typeof window.isItemSuppressedByPilot === "function" && window.isItemSuppressedByPilot(rep, item);
        if (!suppressed && /Needs Review/i.test(item._status || "")) {
          reviewCount++;
        }
      });

      if (typeof fin.needsReviewCount === "number") fin.needsReviewCount = reviewCount;
      if (typeof fin.reviewCount === "number") fin.reviewCount = reviewCount;
    }

    // 2. Auto-calculate Base Rent (8010) at 7.0% of Pilot Turnover Excl. VAT
    const isPilotRentActive = Boolean(
      fin.pilotActive &&
      rep &&
      rep.pilotMode &&
      Math.abs(Number(fin.pilotTurnover || 0)) >= 0.005
    );

    if (!isPilotRentActive) {
      fin.pilotBaseRent = 0;
      return fin;
    }

    const prev8010 = Number(fin.accTotals["8010"] || 0);
    const pilotBaseRent = Number((fin.pilotTurnover * 0.07).toFixed(2));
    fin.pilotBaseRent = pilotBaseRent;
    fin.accTotals["8010"] = pilotBaseRent;
    fin.accCounts["8010"] = 1;
    fin.totalOccupancy = Number((fin.totalOccupancy - prev8010 + pilotBaseRent).toFixed(2));
    fin.ebitda = Number((fin.controllableProfit - fin.totalOccupancy).toFixed(2));
    fin.netProfitBeforeTax = Number((fin.ebitda - fin.totalBelow).toFixed(2));
    return fin;
  }

  // Suppress Income/COGS source rows and 8010 in Pilot Mode
  window.isItemSuppressedByPilot = function(rep, item) {
    if (!rep || !rep.pilotMode || !item) return false;

    const hasPilotTurnover = Math.abs(Number(rep.pilotTurnoverExVat || 0)) >= 0.005;
    const hasPilotCogs = Math.abs(Number(rep.pilotCogsExVat || 0)) >= 0.005;
    if (!hasPilotTurnover && !hasPilotCogs) return false;

    if (hasPilotTurnover && item.code === "8010") {
      return true;
    }

    if (item.manualOverride) return false;

    const sec = String(item.origSection || "").trim();
    if (sec === "Income" || sec === "COGS") {
      if (item.code && !/^(4|5)\d{3}$/.test(item.code) && item.code !== "EXCLUDE") {
        return false;
      }
      return true;
    }

    return false;
  };

  if (typeof window.computeFinancialsForReport === "function") {
    const origComputeForRep = window.computeFinancialsForReport;
    window.computeFinancialsForReport = function(rep) {
      const fin = origComputeForRep.apply(this, arguments);
      return applyPostComputeHooks(fin, rep);
    };
  }

  if (typeof window.computeFinancials === "function") {
    const origCompute = window.computeFinancials;
    window.computeFinancials = function() {
      const fin = origCompute.apply(this, arguments);
      return applyPostComputeHooks(fin, typeof activeReport !== "undefined" ? activeReport : null);
    };
  }
})();

function getVendorNormKey(vendorStr) {
  return typeof normKey === "function"
    ? normKey(vendorStr || "")
    : String(vendorStr || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function showQbVendorBatchPrompt(item, chosenCode) {
  if (!item || !item.vendor || item.isSplitChild || !activeReport || !Array.isArray(activeReport.items)) return;
  const vKey = getVendorNormKey(item.vendor);
  if (!vKey) return;

  const matchingSiblings = activeReport.items.filter(x =>
    x &&
    x.id !== item.id &&
    !x.isSplitChild &&
    !x.isSplitParent &&
    getVendorNormKey(x.vendor) === vKey &&
    x.code !== chosenCode
  );

  const searchEl = document.getElementById("auditSearch");
  const panel = searchEl ? searchEl.closest(".tab-panel") : document.getElementById("tab-audit");
  if (!panel) return;

  let banner = document.getElementById("qbBatchVendorPrompt");
  if (matchingSiblings.length === 0) {
    if (banner) banner.remove();
    return;
  }

  if (!banner) {
    banner = document.createElement("div");
    banner.id = "qbBatchVendorPrompt";
    const tableEl = panel.querySelector("table");
    if (tableEl && tableEl.parentNode) {
      tableEl.parentNode.insertBefore(banner, tableEl);
    } else {
      panel.appendChild(banner);
    }
  }

  const acc = typeof ACCOUNT_MAP !== "undefined" ? ACCOUNT_MAP[chosenCode] : null;
  const targetLabel = chosenCode === "EXCLUDE"
    ? "EXCLUDE — Exclude from P&L"
    : `${chosenCode} — ${acc ? acc.name : chosenCode}`;

  banner.style.cssText = [
    "display:flex",
    "flex-wrap:wrap",
    "align-items:center",
    "justify-content:space-between",
    "gap:10px",
    "padding:10px 14px",
    "margin:10px 0",
    "border-radius:8px",
    "border:1.5px solid #2ca01c",
    "background:rgba(44, 160, 28, 0.12)",
    "color:inherit",
    "font-size:13px"
  ].join(";");

  banner.innerHTML = `
    <div>
      <strong>QuickBooks Rule Suggestion:</strong> Found <strong>${matchingSiblings.length}</strong> other transaction${matchingSiblings.length > 1 ? "s" : ""} for
      <strong>"${escapeHtml(item.vendor)}"</strong>. Map all to <strong>${escapeHtml(targetLabel)}</strong> and save rule?
    </div>
    <div style="display:flex; gap:8px; align-items:center;">
      <button type="button" id="btnQbApplyBatch" style="background:#2ca01c; color:#fff; border:none; border-radius:6px; padding:6px 12px; font-weight:700; cursor:pointer;">
        Apply to All (${matchingSiblings.length + 1}) &amp; Save Rule
      </button>
      <button type="button" id="btnQbDismissBatch" style="background:transparent; color:inherit; border:1px solid currentColor; border-radius:6px; padding:5px 10px; opacity:0.8; cursor:pointer;">
        Just This One
      </button>
    </div>
  `;

  document.getElementById("btnQbApplyBatch").addEventListener("click", () => {
    matchingSiblings.forEach(sib => {
      sib.code = chosenCode;
      sib.manualOverride = true;
      sib.confirmedReview = true;
      sib._status = chosenCode === "EXCLUDE" ? "Excluded (Manual)" : "Mapped (Batch Rule)";
    });
    if (typeof customRules === "object" && customRules !== null) {
      customRules[vKey] = {
        vendor: item.vendor,
        code: chosenCode,
        confirmed: true,
        note: `Batch rule (${acc ? acc.name : chosenCode})`
      };
      if (typeof persistRules === "function") persistRules();
      if (typeof updateRuleBadge === "function") updateRuleBadge();
    }
    banner.remove();
    if (typeof autoSaveActiveState === "function") autoSaveActiveState();
    if (typeof renderAll === "function") renderAll();
    if (typeof showToast === "function") {
      showToast(`Applied ${targetLabel} to all ${matchingSiblings.length + 1} "${item.vendor}" lines & saved rule`);
    }
  });

  document.getElementById("btnQbDismissBatch").addEventListener("click", () => {
    banner.remove();
  });
}

function handleManualAuditGlChange(item, newCode) {
  if (!item || !newCode) return;
  item.code = newCode;
  item.manualOverride = true;
  item.confirmedReview = true;
  item._status = newCode === "EXCLUDE" ? "Excluded (Manual)" : "Mapped (Manual Override)";
  if (item.note && /Needs Review|Unmapped|Auto-excluded/i.test(item.note)) {
    item.note = item.note.replace(/\b(Needs Review|Unmapped)\b/gi, "Manual Override").trim();
  }

  const acc = typeof ACCOUNT_MAP !== "undefined" ? ACCOUNT_MAP[newCode] : null;
  const vKey = getVendorNormKey(item.vendor);
  if (typeof customRules === "object" && customRules !== null && vKey && !item.isSplitChild) {
    customRules[vKey] = {
      vendor: item.vendor,
      code: newCode,
      confirmed: true,
      note: `Manual rule (${acc ? acc.name : newCode})`
    };
    if (typeof persistRules === "function") persistRules();
    if (typeof updateRuleBadge === "function") updateRuleBadge();
  }

  if (typeof autoSaveActiveState === "function") autoSaveActiveState();
  if (typeof renderAll === "function") renderAll();
  showQbVendorBatchPrompt(item, newCode);
  if (typeof showToast === "function") {
    showToast(`Mapped "${item.vendor}" → ${newCode}${acc ? " (" + acc.name + ")" : ""}`);
  }
}

function confirmReviewItemWithSuggestedGl(item, selEl) {
  if (!item) return;
  const chosenCode = selEl && selEl.value ? selEl.value : item.code;
  if (!chosenCode) return;

  item.code = chosenCode;
  item.confirmedReview = true;
  item.manualOverride = true;
  item._status = chosenCode === "EXCLUDE" ? "Excluded (Manual)" : "Mapped (Confirmed)";
  if (item.note && /Needs Review|Unmapped/i.test(item.note)) {
    item.note = item.note.replace(/\b(Needs Review|Unmapped)\b/gi, "Confirmed").trim();
  }

  const acc = typeof ACCOUNT_MAP !== "undefined" ? ACCOUNT_MAP[chosenCode] : null;
  if (typeof customRules === "object" && customRules !== null && item.vendor && !item.isSplitChild) {
    const vKey = getVendorNormKey(item.vendor);
    if (vKey) {
      customRules[vKey] = {
        vendor: item.vendor,
        code: chosenCode,
        confirmed: true,
        note: `Confirmed rule (${acc ? acc.name : chosenCode})`
      };
      if (typeof persistRules === "function") persistRules();
      if (typeof updateRuleBadge === "function") updateRuleBadge();
    }
  }

  if (typeof autoSaveActiveState === "function") autoSaveActiveState();
  if (typeof renderAll === "function") renderAll();
  showQbVendorBatchPrompt(item, chosenCode);
  if (typeof showToast === "function") {
    showToast(`Confirmed & mapped "${item.vendor}" → ${chosenCode}${acc ? " (" + acc.name + ")" : ""}`);
  }
}

function findAuditItemForTableRow(tr) {
  if (!tr || typeof activeReport === "undefined" || !activeReport || !Array.isArray(activeReport.items)) {
    return null;
  }

  const attrOwner = (tr.hasAttribute("data-id") || tr.hasAttribute("data-item-id"))
    ? tr
    : tr.querySelector("[data-id], [data-item-id]");
  const directId = attrOwner ? (attrOwner.getAttribute("data-id") || attrOwner.getAttribute("data-item-id")) : "";
  if (directId) {
    const byAttr = activeReport.items.find(x => String(x.id) === String(directId));
    if (byAttr) return byAttr;
  }

  const rowHtml = tr.innerHTML || "";
  for (let i = 0; i < activeReport.items.length; i++) {
    const candidate = activeReport.items[i];
    if (!candidate || candidate.id === undefined || candidate.id === null) continue;
    const idStr = String(candidate.id);
    if (rowHtml.includes(`'${idStr}'`) || rowHtml.includes(`"${idStr}"`)) {
      return candidate;
    }
  }

  const firstCellText = tr.cells && tr.cells[0] ? tr.cells[0].textContent.trim() : "";
  if (firstCellText) {
    const byId = activeReport.items.find(x => String(x.id) === firstCellText);
    if (byId) return byId;
  }

  const rowText = tr.textContent || "";
  return activeReport.items.find(x =>
    x.vendor && rowText.includes(x.vendor)
  ) || null;
}

function enhanceVendorReviewRows() {
  const searchEl = document.getElementById("auditSearch");
  const panel = searchEl ? searchEl.closest(".tab-panel") : document;
  const tbody = panel ? panel.querySelector("tbody") : null;
  if (!tbody) return;

  tbody.querySelectorAll("tr").forEach(tr => {
    const item = findAuditItemForTableRow(tr);
    const sel = tr.querySelector("select");

    if (sel) {
      if (sel.disabled || sel.hasAttribute("disabled")) {
        sel.disabled = false;
        sel.removeAttribute("disabled");
        sel.style.opacity = "1";
        sel.style.cursor = "pointer";
        sel.title = "Select any 2026 GL account to reclassify this line";
      }
      if (item && sel.dataset.manualOverrideHooked !== "1") {
        sel.dataset.manualOverrideHooked = "1";
        sel.addEventListener("change", (e) => {
          e.stopImmediatePropagation();
          handleManualAuditGlChange(item, sel.value);
        }, true);
      }
    }

    if (tr.dataset.reviewTickAdded === "1") return;
    tr.dataset.reviewTickAdded = "1";

    if (!item || !sel) return;

    const isSuppressed = typeof isItemSuppressedByPilot === "function" && isItemSuppressedByPilot(activeReport, item);
    if (isSuppressed) return;

    const needsReview = /Needs Review/i.test(item._status || "") && !item.confirmedReview;
    if (!needsReview) return;
    if (sel.parentElement.querySelector(".btn-approve-review")) return;

    const wrap = document.createElement("div");
    wrap.style.cssText = "display:flex; align-items:center; gap:6px; width:100%;";
    sel.parentNode.insertBefore(wrap, sel);
    sel.style.flex = "1 1 auto";
    sel.style.minWidth = "0";
    wrap.appendChild(sel);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-approve-review";
    btn.innerHTML = "&#10003;";
    btn.title = "Confirm suggested GL account & remove from Needs Review";
    btn.setAttribute("aria-label", "Confirm suggested GL account");
    btn.style.cssText = [
      "flex:0 0 auto",
      "width:28px",
      "height:28px",
      "border-radius:6px",
      "border:1.5px solid #16a34a",
      "background:#dcfce7",
      "color:#15803d",
      "font-weight:800",
      "font-size:15px",
      "line-height:1",
      "cursor:pointer",
      "display:inline-flex",
      "align-items:center",
      "justify-content:center",
      "transition:all 0.15s ease"
    ].join(";");

    btn.addEventListener("mouseenter", () => {
      btn.style.background = "#16a34a";
      btn.style.color = "#ffffff";
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.background = "#dcfce7";
      btn.style.color = "#15803d";
    });
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      confirmReviewItemWithSuggestedGl(item, sel);
    });

    wrap.appendChild(btn);
  });
}

function formatGlGroupLabel(rawLabel) {
  const cleaned = String(rawLabel || "").replace(/^\d+\.\s*/, "").trim();
  const map = {
    "REVENUE (4000–4999)": "Revenue (4000–4999)",
    "COST OF SALES / COGS (5000–5999)": "Cost of Sales / COGS (5000–5999)",
    "LABOUR & PEOPLE COSTS (6000–6999)": "Labour & People Costs (6000–6999)",
    "CONTROLLABLE OPERATING EXPENSES (7000–7999)": "Controllable Operating Expenses (7000–7999)",
    "OCCUPANCY & FIXED OVERHEADS (8000–8499)": "Occupancy & Fixed Overheads (8000–8499)",
    "NON-OPERATING & FINANCE COSTS (8500–8999)": "Non-Operating & Finance Costs (8500–8999)",
    "BALANCE SHEET & EXCLUDED ITEMS (NON-P&L)": "Balance Sheet & Excluded Items (Non-P&L)"
  };
  return map[cleaned.toUpperCase()] || cleaned;
}

function categorizeGlSelect(sel) {
  if (!sel || sel.tagName !== "SELECT" || sel.dataset.glGrouped === "1") return;
  if (sel.querySelector("optgroup")) {
    sel.dataset.glGrouped = "1";
    return;
  }
  if (typeof COA === "undefined" || typeof ACCOUNT_MAP === "undefined") return;

  const opts = Array.from(sel.options);
  if (opts.length < 4) return;

  let glMatchCount = 0;
  for (let i = 0; i < opts.length; i++) {
    if (opts[i].value && ACCOUNT_MAP[opts[i].value]) glMatchCount++;
  }
  if (glMatchCount < 4) return;

  const currentVal = sel.value;
  const optMap = new Map();
  const leadingPlaceholders = [];

  opts.forEach(opt => {
    if (!opt.value) {
      leadingPlaceholders.push(opt);
    } else {
      optMap.set(opt.value, opt);
    }
  });

  const frag = document.createDocumentFragment();
  leadingPlaceholders.forEach(opt => frag.appendChild(opt));

  let currentGroup = null;
  COA.forEach(row => {
    if (row.type === "HEADER") {
      if (currentGroup && currentGroup.children.length > 0) {
        frag.appendChild(currentGroup);
      }
      currentGroup = document.createElement("optgroup");
      currentGroup.label = formatGlGroupLabel(row.label);
    } else if (row.code && optMap.has(row.code)) {
      if (!currentGroup) {
        currentGroup = document.createElement("optgroup");
        currentGroup.label = "General Ledger Accounts";
      }
      currentGroup.appendChild(optMap.get(row.code));
      optMap.delete(row.code);
    }
  });

  if (currentGroup && currentGroup.children.length > 0) {
    frag.appendChild(currentGroup);
  }

  if (optMap.size > 0) {
    const extraGroup = document.createElement("optgroup");
    extraGroup.label = "Balance Sheet & Excluded Items (Non-P&L)";
    optMap.forEach(opt => extraGroup.appendChild(opt));
    frag.appendChild(extraGroup);
  }

  sel.innerHTML = "";
  sel.appendChild(frag);
  sel.value = currentVal;
  sel.dataset.glGrouped = "1";
}

function categorizeAllGlDropdowns(root) {
  const scope = root && root.querySelectorAll ? root : document;
  scope.querySelectorAll("select").forEach(categorizeGlSelect);
}

function isNonPnlSectionRow(row) {
  if (!row) return false;
  if (row.sec === "BS" || row.type === "CASH" || row.key === "NET_CASH") return true;
  if (row.code === "EXCLUDE" || (row.code && row.code.startsWith("BS-"))) return true;
  if (row.type === "HEADER" && /BALANCE SHEET|EXCLUDED ITEMS/i.test(row.label || "")) return true;
  return false;
}

function formatFullMonthYear(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || "";
  const [yyyy, mm] = ym.split("-");
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const idx = Number(mm) - 1;
  return months[idx] ? `${months[idx]} ${yyyy}` : ym;
}

function stripCategoryCodeRange(label) {
  return String(label || "").replace(/\s*\(\d{4}\s*[–-]\s*\d{4}\)\s*$/g, "").trim();
}

// Spur Pegasus OOXML Cell Styles for Excel (.XLSX)
const PEGASUS_XLSX_STYLES = {
  title: {
    fill: { patternType: "solid", fgColor: { rgb: "1B365D" } },
    font: { name: "Calibri", sz: 13, bold: true, color: { rgb: "FFFFFF" } },
    alignment: { horizontal: "left", vertical: "center" }
  },
  subtitle: {
    fill: { patternType: "solid", fgColor: { rgb: "FDF6EC" } },
    font: { name: "Calibri", sz: 10, italic: true, color: { rgb: "1B365D" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: { bottom: { style: "medium", color: { rgb: "E08A1E" } } }
  },
  thLeft: {
    fill: { patternType: "solid", fgColor: { rgb: "C8102E" } },
    font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "FFFFFF" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: { bottom: { style: "medium", color: { rgb: "E08A1E" } } }
  },
  thRight: {
    fill: { patternType: "solid", fgColor: { rgb: "C8102E" } },
    font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "FFFFFF" } },
    alignment: { horizontal: "right", vertical: "center" },
    border: { bottom: { style: "medium", color: { rgb: "E08A1E" } } }
  },
  thCenter: {
    fill: { patternType: "solid", fgColor: { rgb: "C8102E" } },
    font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "FFFFFF" } },
    alignment: { horizontal: "center", vertical: "center" },
    border: { bottom: { style: "medium", color: { rgb: "E08A1E" } } }
  },
  secHeader: {
    fill: { patternType: "solid", fgColor: { rgb: "1B365D" } },
    font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "FFFFFF" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "1B365D" } },
      bottom: { style: "thin", color: { rgb: "E08A1E" } }
    }
  },
  rowEvenLeft: {
    fill: { patternType: "solid", fgColor: { rgb: "FFFFFF" } },
    font: { name: "Calibri", sz: 10, color: { rgb: "1E293B" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
  },
  rowEvenRight: {
    fill: { patternType: "solid", fgColor: { rgb: "FFFFFF" } },
    font: { name: "Calibri", sz: 10, color: { rgb: "1E293B" } },
    alignment: { horizontal: "right", vertical: "center" },
    border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
  },
  rowEvenCenter: {
    fill: { patternType: "solid", fgColor: { rgb: "FFFFFF" } },
    font: { name: "Calibri", sz: 10, color: { rgb: "475569" } },
    alignment: { horizontal: "center", vertical: "center" },
    border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
  },
  rowOddLeft: {
    fill: { patternType: "solid", fgColor: { rgb: "F8FAFC" } },
    font: { name: "Calibri", sz: 10, color: { rgb: "1E293B" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
  },
  rowOddRight: {
    fill: { patternType: "solid", fgColor: { rgb: "F8FAFC" } },
    font: { name: "Calibri", sz: 10, color: { rgb: "1E293B" } },
    alignment: { horizontal: "right", vertical: "center" },
    border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
  },
  rowOddCenter: {
    fill: { patternType: "solid", fgColor: { rgb: "F8FAFC" } },
    font: { name: "Calibri", sz: 10, color: { rgb: "475569" } },
    alignment: { horizontal: "center", vertical: "center" },
    border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
  },
  subtotalLeft: {
    fill: { patternType: "solid", fgColor: { rgb: "E6ECF5" } },
    font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "1B365D" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "94A3B8" } },
      bottom: { style: "thin", color: { rgb: "1B365D" } }
    }
  },
  subtotalRight: {
    fill: { patternType: "solid", fgColor: { rgb: "E6ECF5" } },
    font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "1B365D" } },
    alignment: { horizontal: "right", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "94A3B8" } },
      bottom: { style: "thin", color: { rgb: "1B365D" } }
    }
  },
  kpiLeft: {
    fill: { patternType: "solid", fgColor: { rgb: "FEF3C7" } },
    font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "78350F" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "E08A1E" } },
      bottom: { style: "medium", color: { rgb: "E08A1E" } }
    }
  },
  kpiRight: {
    fill: { patternType: "solid", fgColor: { rgb: "FEF3C7" } },
    font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "78350F" } },
    alignment: { horizontal: "right", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "E08A1E" } },
      bottom: { style: "medium", color: { rgb: "E08A1E" } }
    }
  },
  finalLeft: {
    fill: { patternType: "solid", fgColor: { rgb: "C8102E" } },
    font: { name: "Calibri", sz: 11, bold: true, color: { rgb: "FFFFFF" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "medium", color: { rgb: "1B365D" } },
      bottom: { style: "double", color: { rgb: "1B365D" } }
    }
  },
  finalRight: {
    fill: { patternType: "solid", fgColor: { rgb: "C8102E" } },
    font: { name: "Calibri", sz: 11, bold: true, color: { rgb: "FFFFFF" } },
    alignment: { horizontal: "right", vertical: "center" },
    border: {
      top: { style: "medium", color: { rgb: "1B365D" } },
      bottom: { style: "double", color: { rgb: "1B365D" } }
    }
  },
  statusOk: {
    fill: { patternType: "solid", fgColor: { rgb: "DCFCE7" } },
    font: { name: "Calibri", sz: 9.5, bold: true, color: { rgb: "166534" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
  },
  statusWarn: {
    fill: { patternType: "solid", fgColor: { rgb: "FEF3C7" } },
    font: { name: "Calibri", sz: 9.5, bold: true, color: { rgb: "92400E" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
  },
  statusExcl: {
    fill: { patternType: "solid", fgColor: { rgb: "F1F5F9" } },
    font: { name: "Calibri", sz: 9.5, italic: true, color: { rgb: "64748B" } },
    alignment: { horizontal: "left", vertical: "center" },
    border: { bottom: { style: "thin", color: { rgb: "E2E8F0" } } }
  }
};

function styleRangeRow(ws, r, colLetters, styleObj) {
  colLetters.forEach(col => {
    const addr = `${col}${r}`;
    if (!ws[addr]) ws[addr] = { t: "s", v: "" };
    ws[addr].s = styleObj;
  });
}

function buildExportAuditRows(fin) {
  const rows = [];
  activeReport.items.forEach(item => {
    if (!item || item.isSplitParent) return; // Prevent double-counting split parent lines

    const suppressed = typeof isItemSuppressedByPilot === "function" && isItemSuppressedByPilot(activeReport, item);
    const effCode = suppressed ? "EXCLUDE" : item.code;
    const acc = ACCOUNT_MAP[effCode];
    const effAmt = (!suppressed && fin.vatMode === "EXCL" && acc && acc.vatable)
      ? Number((item.amount / 1.15).toFixed(2))
      : item.amount;

    const isRentSuppressed = suppressed && item.code === "8010";
    const statusText = isRentSuppressed
      ? "Excluded – Replaced by Pilot 7% Base Rent"
      : (suppressed ? "Excluded – Replaced by Pilot POS" : item._status);
    const noteText = isRentSuppressed
      ? `Replaced by Pilot 7% Base Rent (7.0% of Turnover Excl. VAT) — ${item.note}`
      : (suppressed
        ? `Replaced by Pilot POS ${item.origSection === "Income" ? "Turnover (Excl. VAT)" : "Cost of Sales (Excl. VAT)"} — ${item.note}`
        : item.note);

    rows.push({
      id: item.id,
      origSection: item.origSection,
      csvRow: item.csvRow,
      vendor: item.vendor,
      amount: effAmt,
      code: effCode,
      accName: acc ? acc.name : "UNMAPPED",
      accGroup: acc ? acc.group : "CHECK",
      status: statusText,
      note: noteText
    });
  });

  if (fin.pilotActive) {
    const accRev = ACCOUNT_MAP["4010"];
    const accCogs = ACCOUNT_MAP["5010"];
    rows.push({
      id: "PILOT-REV",
      origSection: "Pilot POS",
      csvRow: "PILOT",
      vendor: "Pilot POS Turnover (Excl. VAT)",
      amount: Number(fin.pilotTurnover.toFixed(2)),
      code: "4010",
      accName: accRev ? accRev.name : "Food & Beverage Sales (POS)",
      accGroup: accRev ? accRev.group : "Revenue",
      status: "Pilot POS Override (Excl. VAT)",
      note: "Authoritative Pilot POS Turnover Excl. VAT (replaces cashbook Income rows)"
    });
    rows.push({
      id: "PILOT-COGS",
      origSection: "Pilot POS",
      csvRow: "PILOT",
      vendor: "Pilot POS Cost of Sales (Excl. VAT)",
      amount: Number(fin.pilotCogs.toFixed(2)),
      code: "5010",
      accName: accCogs ? accCogs.name : "Cost of Sales - Food (Proteins, Dry & Groceries)",
      accGroup: accCogs ? accCogs.group : "COGS",
      status: "Pilot POS Override (Excl. VAT)",
      note: "Authoritative Pilot POS Cost of Sales Excl. VAT (replaces cashbook COGS rows)"
    });

    if (fin.pilotBaseRent > 0) {
      const accRent = ACCOUNT_MAP["8010"];
      rows.push({
        id: "PILOT-RENT",
        origSection: "Pilot POS",
        csvRow: "PILOT",
        vendor: "Pilot Base Rent (7% of Turnover Excl. VAT)",
        amount: Number(fin.pilotBaseRent.toFixed(2)),
        code: "8010",
        accName: accRent ? accRent.name : "Base Store Rental",
        accGroup: accRent ? accRent.group : "Occupancy",
        status: "Auto-Calculated (7% of Turnover Excl. VAT)",
        note: `Automatically calculated at 7.0% of Pilot Turnover Excl. VAT (${fmtZar(fin.pilotTurnover)})`
      });
    }
  }

  return rows;
}

function exportThreeTabWorkbook() {
  const fin = computeFinancials();
  if (!fin) return;

  if (typeof XLSX === "undefined") {
    showToast("Offline fallback: Downloading CSV summary...");
    exportOfflineCsv(fin);
    return;
  }

  const wb = XLSX.utils.book_new();
  const exportAuditRows = buildExportAuditRows(fin);
  const auditCount = exportAuditRows.length;
  const audStart = 5;
  const audEnd = Math.max(audStart, audStart + auditCount - 1);
  const periodFull = formatFullMonthYear(activeReport.period);
  const generatedDate = new Date().toLocaleDateString("en-ZA", { year: "numeric", month: "short", day: "numeric" });

  // Filter out empty detail rows and orphan section headers
  const candidateRows = COA.filter(item => {
    if (isNonPnlSectionRow(item)) return false;
    if (!item.code) return true;
    if (fin.pilotActive && (item.sec === "REV" || item.sec === "COGS") && item.code !== "4010" && item.code !== "5010") {
      return false;
    }
    const amt = fin.accTotals[item.code] || 0;
    const cnt = fin.accCounts[item.code] || 0;
    return Math.abs(amt) >= 0.005 || cnt > 0;
  });

  const activePnlRows = [];
  let pendingHeader = null;
  candidateRows.forEach(item => {
    if (item.type === "HEADER") {
      pendingHeader = item;
    } else if (item.code) {
      if (pendingHeader) {
        activePnlRows.push(pendingHeader);
        pendingHeader = null;
      }
      activePnlRows.push(item);
    } else {
      pendingHeader = null;
      activePnlRows.push(item);
    }
  });

  // ==========================================================================
  // TAB 1: 2026_Income_Statement (Spur Pegasus Styled)
  // ==========================================================================
  const wsPnlData = [
    [`Sabino Canyon Spur - Income Statement ${periodFull}`.trim(), "", "", ""],
    [`Generated: ${generatedDate}`, "", "", ""],
    ["", "", "", ""],
    ["2026 Spur Account Name", "P&L Classification", "Amount (ZAR)", "% of Turnover"]
  ];

  const rowIndexMap = {};
  const secRowBounds = {};
  let rNum = 5;

  activePnlRows.forEach(item => {
    if (item.type === "HEADER") {
      wsPnlData.push([stripCategoryCodeRange(item.label), "", "", ""]);
      rowIndexMap[item.label] = rNum++;
    } else if (item.code) {
      rowIndexMap[item.code] = rNum;
      if (!secRowBounds[item.sec]) secRowBounds[item.sec] = { first: rNum, last: rNum };
      secRowBounds[item.sec].last = rNum;
      wsPnlData.push([item.name, item.group, 0, 0]);
      rNum++;
    } else {
      rowIndexMap[item.key] = rNum;
      wsPnlData.push([item.label, "P&L Summary", 0, 0]);
      rNum++;
    }
  });

  const wsPnl = XLSX.utils.aoa_to_sheet(wsPnlData);
  const netRevRow = rowIndexMap["NET_TURNOVER"];

  styleRangeRow(wsPnl, 1, ["A", "B", "C", "D"], PEGASUS_XLSX_STYLES.title);
  styleRangeRow(wsPnl, 2, ["A", "B", "C", "D"], PEGASUS_XLSX_STYLES.subtitle);
  wsPnl["A4"].s = PEGASUS_XLSX_STYLES.thLeft;
  wsPnl["B4"].s = PEGASUS_XLSX_STYLES.thLeft;
  wsPnl["C4"].s = PEGASUS_XLSX_STYLES.thRight;
  wsPnl["D4"].s = PEGASUS_XLSX_STYLES.thRight;
  wsPnl["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } }
  ];

  const pnlRowHeights = [{ hpt: 28 }, { hpt: 20 }, { hpt: 10 }, { hpt: 24 }];
  let detailStripe = 0;

  activePnlRows.forEach(item => {
    if (item.type === "HEADER") {
      const r = rowIndexMap[item.label];
      styleRangeRow(wsPnl, r, ["A", "B", "C", "D"], PEGASUS_XLSX_STYLES.secHeader);
      pnlRowHeights.push({ hpt: 22 });
      detailStripe = 0;
    } else if (item.code) {
      const r = rowIndexMap[item.code];
      const valAmt = Number((fin.accTotals[item.code] || 0).toFixed(2));
      const valPct = fin.netTurnover ? valAmt / fin.netTurnover : 0;
      const isEven = detailStripe++ % 2 === 0;
      const stL = isEven ? PEGASUS_XLSX_STYLES.rowEvenLeft : PEGASUS_XLSX_STYLES.rowOddLeft;
      const stR = isEven ? PEGASUS_XLSX_STYLES.rowEvenRight : PEGASUS_XLSX_STYLES.rowOddRight;

      wsPnl[`A${r}`].s = stL;
      wsPnl[`B${r}`].s = stL;
      wsPnl[`C${r}`] = {
        t: "n",
        f: `SUMIFS('Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd},'Vendor_Mapping_Audit'!$F$${audStart}:$F$${audEnd},"${item.code}")`,
        v: valAmt,
        z: '"R "#,##0.00',
        s: stR
      };
      wsPnl[`D${r}`] = {
        t: "n",
        f: `IFERROR(C${r}/$C$${netRevRow},0)`,
        v: valPct,
        z: "0.0%",
        s: stR
      };
      pnlRowHeights.push({ hpt: 19 });
    } else if (item.key) {
      const r = rowIndexMap[item.key];
      const isFinal = item.type === "FINAL";
      const isKpi = item.type === "KPI";
      const stL = isFinal ? PEGASUS_XLSX_STYLES.finalLeft : (isKpi ? PEGASUS_XLSX_STYLES.kpiLeft : PEGASUS_XLSX_STYLES.subtotalLeft);
      const stR = isFinal ? PEGASUS_XLSX_STYLES.finalRight : (isKpi ? PEGASUS_XLSX_STYLES.kpiRight : PEGASUS_XLSX_STYLES.subtotalRight);

      wsPnl[`A${r}`].s = stL;
      wsPnl[`B${r}`].s = stL;

      const setSub = (formulaStr, numVal) => {
        wsPnl[`C${r}`] = { t: "n", f: formulaStr, v: Number(numVal.toFixed(2)), z: '"R "#,##0.00', s: stR };
        wsPnl[`D${r}`] = { t: "n", f: `IFERROR(C${r}/$C$${netRevRow},0)`, v: fin.netTurnover ? numVal / fin.netTurnover : 0, z: "0.0%", s: stR };
      };

      if (item.sec) {
        const b = secRowBounds[item.sec];
        const secTotMap = {
          NET_TURNOVER: fin.netTurnover,
          TOTAL_COGS: fin.totalCogs,
          TOTAL_LABOUR: fin.totalLabour,
          TOTAL_OPEX: fin.totalOpex,
          TOTAL_OCCUPANCY: fin.totalOccupancy,
          TOTAL_BELOW: fin.totalBelow
        };
        if (b) {
          setSub(`SUM(C${b.first}:C${b.last})`, secTotMap[item.key] || 0);
        } else {
          wsPnl[`C${r}`] = { t: "n", v: 0, z: '"R "#,##0.00', s: stR };
          wsPnl[`D${r}`] = { t: "n", f: `IFERROR(C${r}/$C$${netRevRow},0)`, v: 0, z: "0.0%", s: stR };
        }
      } else if (item.key === "GROSS_PROFIT") {
        setSub(`C${netRevRow}-C${rowIndexMap["TOTAL_COGS"]}`, fin.grossProfit);
      } else if (item.key === "PRIME_COST") {
        setSub(`C${rowIndexMap["TOTAL_COGS"]}+C${rowIndexMap["TOTAL_LABOUR"]}`, fin.primeCost);
      } else if (item.key === "CONTROLLABLE_PROFIT") {
        setSub(`C${rowIndexMap["GROSS_PROFIT"]}-C${rowIndexMap["TOTAL_LABOUR"]}-C${rowIndexMap["TOTAL_OPEX"]}`, fin.controllableProfit);
      } else if (item.key === "EBITDA") {
        setSub(`C${rowIndexMap["CONTROLLABLE_PROFIT"]}-C${rowIndexMap["TOTAL_OCCUPANCY"]}`, fin.ebitda);
      } else if (item.key === "NET_PROFIT") {
        setSub(`C${rowIndexMap["EBITDA"]}-C${rowIndexMap["TOTAL_BELOW"]}`, fin.netProfitBeforeTax);
      }
      pnlRowHeights.push({ hpt: isFinal ? 24 : 21 });
    }
  });

  wsPnl["!rows"] = pnlRowHeights;
  wsPnl["!cols"] = [{ wch: 52 }, { wch: 24 }, { wch: 18 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, wsPnl, "2026_Income_Statement");

  // ==========================================================================
  // TAB 2: Vendor_Mapping_Audit (Spur Pegasus Styled)
  // ==========================================================================
  const wsAudData = [
    [`Sabino Canyon Spur - Vendor & Transaction Mapping Audit ${periodFull}`.trim(), "", "", "", "", "", "", "", "", ""],
    ["CSV Inflows:", 0, "CSV Outflows:", 0, "Cashbook Surplus:", 0, "Unmapped:", 0, "Status:", `Generated: ${generatedDate}`],
    ["", "", "", "", "", "", "", "", "", ""],
    ["Audit ID", "Source Section", "Row", "Vendor / Transaction Description", "Amount (ZAR)", "Mapped 2026 Code", "Mapped 2026 Account Name", "P&L Classification", "Reclassification Status", "Audit & Compliance Notes"]
  ];

  exportAuditRows.forEach(r => {
    wsAudData.push([
      r.id, r.origSection, r.csvRow, r.vendor, r.amount,
      r.code, r.accName, r.accGroup, r.status, r.note
    ]);
  });

  const audTotRow = audEnd + 1;
  wsAudData.push(["TOTAL", "", "", `All ${auditCount} Audit & Override Lines`, 0, "", "", "", "", ""]);

  const wsAud = XLSX.utils.aoa_to_sheet(wsAudData);
  const audCols = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  styleRangeRow(wsAud, 1, audCols, PEGASUS_XLSX_STYLES.title);
  styleRangeRow(wsAud, 2, audCols, PEGASUS_XLSX_STYLES.subtitle);
  wsAud["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 9 } }];

  audCols.forEach(c => {
    wsAud[`${c}4`].s = (c === "E") ? PEGASUS_XLSX_STYLES.thRight : ((c === "A" || c === "B" || c === "C" || c === "F") ? PEGASUS_XLSX_STYLES.thCenter : PEGASUS_XLSX_STYLES.thLeft);
  });

  wsAud["B2"] = { t: "n", f: `SUMIF(B${audStart}:B${audEnd},"Income",E${audStart}:E${audEnd})`, v: Number(fin.rawInflows.toFixed(2)), z: '"R "#,##0.00', s: PEGASUS_XLSX_STYLES.subtitle };
  wsAud["D2"] = { t: "n", f: `SUMIFS(E${audStart}:E${audEnd},B${audStart}:B${audEnd},"<>Income",B${audStart}:B${audEnd},"<>Pilot POS")`, v: Number(fin.rawOutflows.toFixed(2)), z: '"R "#,##0.00', s: PEGASUS_XLSX_STYLES.subtitle };
  wsAud["F2"] = { t: "n", f: "B2-D2", v: Number(fin.netCashSurplus.toFixed(2)), z: '"R "#,##0.00', s: PEGASUS_XLSX_STYLES.subtitle };
  wsAud["H2"] = { t: "n", f: `COUNTIF(G${audStart}:G${audEnd},"UNMAPPED")`, v: 0, z: "#,##0", s: PEGASUS_XLSX_STYLES.subtitle };
  wsAud["J2"] = { t: "s", v: `Generated: ${generatedDate}`, s: PEGASUS_XLSX_STYLES.subtitle };

  exportAuditRows.forEach((rowObj, idx) => {
    const r = audStart + idx;
    const isEven = idx % 2 === 0;
    const stL = isEven ? PEGASUS_XLSX_STYLES.rowEvenLeft : PEGASUS_XLSX_STYLES.rowOddLeft;
    const stR = isEven ? PEGASUS_XLSX_STYLES.rowEvenRight : PEGASUS_XLSX_STYLES.rowOddRight;
    const stC = isEven ? PEGASUS_XLSX_STYLES.rowEvenCenter : PEGASUS_XLSX_STYLES.rowOddCenter;

    wsAud[`A${r}`].s = stC;
    wsAud[`B${r}`].s = stC;
    wsAud[`C${r}`].s = stC;
    wsAud[`D${r}`].s = stL;
    wsAud[`E${r}`] = { t: "n", v: rowObj.amount, z: '"R "#,##0.00', s: stR };
    wsAud[`F${r}`].s = stC;
    wsAud[`G${r}`] = { t: "s", v: rowObj.accName, s: stL };
    wsAud[`H${r}`] = { t: "s", v: rowObj.accGroup, s: stL };

    let stStatus = PEGASUS_XLSX_STYLES.statusOk;
    if (/Excluded/i.test(rowObj.status)) stStatus = PEGASUS_XLSX_STYLES.statusExcl;
    else if (/Flag|Needs Review|Pilot|Auto-Calculated/i.test(rowObj.status)) stStatus = PEGASUS_XLSX_STYLES.statusWarn;
    wsAud[`I${r}`].s = stStatus;
    wsAud[`J${r}`].s = stL;
  });

  styleRangeRow(wsAud, audTotRow, audCols, PEGASUS_XLSX_STYLES.finalLeft);
  wsAud[`E${audTotRow}`] = {
    t: "n",
    f: `SUM(E${audStart}:E${audEnd})`,
    v: Number(exportAuditRows.reduce((s, r) => s + r.amount, 0).toFixed(2)),
    z: '"R "#,##0.00',
    s: PEGASUS_XLSX_STYLES.finalRight
  };

  wsAud["!cols"] = [{ wch: 12 }, { wch: 14 }, { wch: 9 }, { wch: 42 }, { wch: 16 }, { wch: 16 }, { wch: 44 }, { wch: 22 }, { wch: 34 }, { wch: 56 }];
  XLSX.utils.book_append_sheet(wb, wsAud, "Vendor_Mapping_Audit");

  // ==========================================================================
  // TAB 3: Raw_vs_2026_Comparison (Spur Pegasus Styled)
  // ==========================================================================
  const wsCmpData = [
    [`Sabino Canyon Spur - Raw Report vs. 2026 P&L Bridge ${periodFull}`.trim(), "", "", "", "", "", ""],
    [`Generated: ${generatedDate}`, "", "", "", "", "", ""],
    ["", "", "", "", "", "", ""],
    ["P&L Category / Metric", "Raw Report (ZAR)", "Raw %", "Reclassified 2026 (ZAR)", "2026 %", "Variance (ZAR)", "Primary Structural Driver"],
    ["Net Turnover", 0, 0, 0, 0, 0, fin.pilotActive ? "Uses Pilot POS Turnover (Excl. VAT); cashbook Income rows suppressed" : "Top-line inflows (less any excluded revenue lines)"],
    ["Cost of Sales (COGS)", 0, 0, 0, 0, 0, fin.pilotActive ? "Uses Pilot POS Cost of Sales (Excl. VAT); EasiShoppe kept in LP Gas (7220)" : "Moves fresh produce (Market) & coffee beans into COGS; EasiShoppe moved to LP Gas"],
    ["GROSS PROFIT (GP)", 0, 0, 0, 0, 0, "True store-level food & beverage margin"],
    ["Labour & People Costs", 0, 0, 0, 0, 0, "Consolidates Staff Transport, Uber, Uniforms & LMS training (15% VAT retained)"],
    ["PRIME COST (COGS + LABOUR)", 0, 0, 0, 0, 0, "Core controllable restaurant benchmark"],
    ["Controllable Operating Expenses", 0, 0, 0, 0, 0, "Includes Royalties, Nat. Marketing, Charity (7490) & EasiShoppe LP Gas (15% VAT retained)"],
    ["Occupancy & Debit Orders", 0, 0, 0, 0, 0, fin.pilotBaseRent > 0 ? "Base Rent auto-calculated at 7.0% of Pilot Turnover Excl. VAT + store insurance & debit orders" : "Store rental, commercial insurance & debit orders (15% VAT retained)"],
    ["EBITDA", 0, 0, 0, 0, 0, "True operating cash flow before interest, Balance Sheet VAT & Excluded items"],
    ["Non-OpEx / Finance Costs", 0, 0, 0, 0, 0, "Removes SARS VAT settlement & moves LSM/Maintenance to OpEx"],
    ["NET PROFIT BEFORE TAX (P&L)", 0, 0, 0, 0, 0, "True P&L profit once Pilot POS, 7% Base Rent & Balance Sheet VAT adjustments are applied"],
    [fin.pilotActive ? "Suppressed CSV Lines, 7% Rent & Non-P&L" : "Balance Sheet VAT & Excluded Items", 0, 0, 0, 0, 0, fin.pilotActive ? "Cashbook Income/COGS/8010 replaced by Pilot POS & 7% Base Rent, plus SARS VAT & CapEx" : "SARS VAT liability, CapEx & items marked EXCLUDE outside P&L"],
    ["RECONCILED CASHBOOK SURPLUS", 0, 0, 0, 0, 0, "Exact cashbook surplus reconciliation to source report"]
  ];

  const wsCmp = XLSX.utils.aoa_to_sheet(wsCmpData);
  const cmpCols = ["A", "B", "C", "D", "E", "F", "G"];
  styleRangeRow(wsCmp, 1, cmpCols, PEGASUS_XLSX_STYLES.title);
  styleRangeRow(wsCmp, 2, cmpCols, PEGASUS_XLSX_STYLES.subtitle);
  wsCmp["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 6 } }
  ];
  cmpCols.forEach(c => {
    wsCmp[`${c}4`].s = (c === "A" || c === "G") ? PEGASUS_XLSX_STYLES.thLeft : PEGASUS_XLSX_STYLES.thRight;
  });

  // Compute raw section sums directly from exportAuditRows so cached values match SUMIF 100%
  const rawSums = { Income: 0, COGS: 0, Labour: 0, OPEX: 0, "Debit Orders": 0, NonOPEX: 0 };
  exportAuditRows.forEach(r => {
    if (Object.prototype.hasOwnProperty.call(rawSums, r.origSection)) {
      rawSums[r.origSection] += r.amount;
    }
  });

  const rawRev = rawSums["Income"];
  const rawCogs = rawSums["COGS"];
  const rawGP = rawRev - rawCogs;
  const rawLab = rawSums["Labour"];
  const rawPrime = rawCogs + rawLab;
  const rawOpex = rawSums["OPEX"];
  const rawDebit = rawSums["Debit Orders"];
  const rawEbitda = rawGP - rawLab - rawOpex - rawDebit;
  const rawNonOp = rawSums["NonOPEX"];
  const rawNet = rawEbitda - rawNonOp;
  const totalNonPnl = fin.netProfitBeforeTax - fin.netCashSurplus;

  const bsAuditSum = `SUMIFS('Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd},'Vendor_Mapping_Audit'!$F$${audStart}:$F$${audEnd},"BS-VAT")+SUMIFS('Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd},'Vendor_Mapping_Audit'!$F$${audStart}:$F$${audEnd},"BS-CAP")+`;
  const pilotBridgeTerm = fin.pilotActive
    ? `+SUMIFS('Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd},'Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"Pilot POS",'Vendor_Mapping_Audit'!$F$${audStart}:$F$${audEnd},"4010")-SUMIFS('Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd},'Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"Pilot POS",'Vendor_Mapping_Audit'!$F$${audStart}:$F$${audEnd},"5010")-SUMIFS('Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd},'Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"Pilot POS",'Vendor_Mapping_Audit'!$F$${audStart}:$F$${audEnd},"8010")`
    : "";
  const nonPnlFormula = `${bsAuditSum}SUMIFS('Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd},'Vendor_Mapping_Audit'!$F$${audStart}:$F$${audEnd},"EXCLUDE",'Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"<>Income")-SUMIFS('Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd},'Vendor_Mapping_Audit'!$F$${audStart}:$F$${audEnd},"EXCLUDE",'Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"Income")${pilotBridgeTerm}`;

  const cmpFormulas = [
    [5,  `SUMIF('Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"Income",'Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd})`, rawRev, `'2026_Income_Statement'!C${netRevRow}`, fin.netTurnover, "NORMAL"],
    [6,  `SUMIF('Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"COGS",'Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd})`, rawCogs, `'2026_Income_Statement'!C${rowIndexMap["TOTAL_COGS"]}`, fin.totalCogs, "NORMAL"],
    [7,  "B5-B6", rawGP, "D5-D6", fin.grossProfit, "KPI"],
    [8,  `SUMIF('Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"Labour",'Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd})`, rawLab, `'2026_Income_Statement'!C${rowIndexMap["TOTAL_LABOUR"]}`, fin.totalLabour, "NORMAL"],
    [9,  "B6+B8", rawPrime, "D6+D8", fin.primeCost, "KPI"],
    [10, `SUMIF('Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"OPEX",'Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd})`, rawOpex, `'2026_Income_Statement'!C${rowIndexMap["TOTAL_OPEX"]}`, fin.totalOpex, "NORMAL"],
    [11, `SUMIF('Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"Debit Orders",'Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd})`, rawDebit, `'2026_Income_Statement'!C${rowIndexMap["TOTAL_OCCUPANCY"]}`, fin.totalOccupancy, "NORMAL"],
    [12, "B7-B8-B10-B11", rawEbitda, "D7-D8-D10-D11", fin.ebitda, "KPI"],
    [13, `SUMIF('Vendor_Mapping_Audit'!$B$${audStart}:$B$${audEnd},"NonOPEX",'Vendor_Mapping_Audit'!$E$${audStart}:$E$${audEnd})`, rawNonOp, `'2026_Income_Statement'!C${rowIndexMap["TOTAL_BELOW"]}`, fin.totalBelow, "NORMAL"],
    [14, "B12-B13", rawNet, "D12-D13", fin.netProfitBeforeTax, "FINAL"],
    [15, "0", 0, nonPnlFormula, totalNonPnl, "NORMAL"],
    [16, "B14-B15", rawNet, "D14-D15", fin.netCashSurplus, "SUB"]
  ];

  cmpFormulas.forEach(([r, fB, vB, fD, vD, rowKind], idx) => {
    const isEven = idx % 2 === 0;
    let stL = isEven ? PEGASUS_XLSX_STYLES.rowEvenLeft : PEGASUS_XLSX_STYLES.rowOddLeft;
    let stR = isEven ? PEGASUS_XLSX_STYLES.rowEvenRight : PEGASUS_XLSX_STYLES.rowOddRight;
    if (rowKind === "KPI") { stL = PEGASUS_XLSX_STYLES.kpiLeft; stR = PEGASUS_XLSX_STYLES.kpiRight; }
    else if (rowKind === "FINAL") { stL = PEGASUS_XLSX_STYLES.finalLeft; stR = PEGASUS_XLSX_STYLES.finalRight; }
    else if (rowKind === "SUB") { stL = PEGASUS_XLSX_STYLES.subtotalLeft; stR = PEGASUS_XLSX_STYLES.subtotalRight; }

    wsCmp[`A${r}`].s = stL;
    wsCmp[`B${r}`] = { t: "n", f: fB, v: Number(vB.toFixed(2)), z: '"R "#,##0.00', s: stR };
    wsCmp[`C${r}`] = { t: "n", f: `IFERROR(B${r}/$B$5,0)`, v: rawRev ? vB / rawRev : 0, z: "0.0%", s: stR };
    wsCmp[`D${r}`] = { t: "n", f: fD, v: Number(vD.toFixed(2)), z: '"R "#,##0.00', s: stR };
    wsCmp[`E${r}`] = { t: "n", f: `IFERROR(D${r}/$D$5,0)`, v: fin.netTurnover ? vD / fin.netTurnover : 0, z: "0.0%", s: stR };
    wsCmp[`F${r}`] = { t: "n", f: `D${r}-B${r}`, v: Number((vD - vB).toFixed(2)), z: '"R "#,##0.00', s: stR };
    wsCmp[`G${r}`].s = stL;
  });

  wsCmp["!cols"] = [{ wch: 38 }, { wch: 18 }, { wch: 12 }, { wch: 20 }, { wch: 12 }, { wch: 18 }, { wch: 62 }];
  XLSX.utils.book_append_sheet(wb, wsCmp, "Raw_vs_2026_Comparison");

  const safeTitle = activeReport.name.replace(/[^a-zA-Z0-9_-]/g, "_").replace(/_+/g, "_");
  const outName = `Sabino_Canyon_Spur_2026_PnL_${safeTitle}.xlsx`;
  XLSX.writeFile(wb, outName);
  showToast(`Exported Spur Pegasus Styled Excel Workbook: ${outName}`);
}

function exportOfflineCsv(fin) {
  let csvLines = ["2026 Spur Account Name,P&L Classification,Amount (ZAR),% Turnover"];
  COA.forEach(item => {
    if (isNonPnlSectionRow(item)) return;
    if (item.code) {
      const amt = fin.accTotals[item.code] || 0;
      if (Math.abs(amt) < 0.005) return;
      const pct = fin.netTurnover ? (amt / fin.netTurnover * 100).toFixed(1) + "%" : "0.0%";
      csvLines.push(`"${item.name}","${item.group}",${amt.toFixed(2)},"${pct}"`);
    }
  });
  downloadBlob(new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" }), "Sabino_Canyon_Spur_2026_PnL_Offline.csv");
}

// ============================================================================
// 10. EXECUTIVE SPUR PEGASUS PDF EXPORT (CLEAN P&L & OCT–FEB MoM)
// ============================================================================
function exportStatementPdf(mode) {
  const fin = computeFinancials();
  if (!fin) return;

  const isMom = mode === "MOM";
  const win = window.open("", "_blank", "width=1200,height=840");
  if (!win) {
    alert("Pop-up blocked — please allow pop-ups for this site to generate the PDF.");
    return;
  }

  const periodFull = formatFullMonthYear(activeReport.period);
  const generatedDate = new Date().toLocaleDateString("en-ZA", { year: "numeric", month: "short", day: "numeric" });

  let title = `Sabino Canyon Spur - Income Statement ${periodFull}`.trim();
  let subtitle = `Generated: ${generatedDate}`;
  let tableHtml = "";

  if (!isMom) {
    const subValues = {
      NET_TURNOVER: fin.netTurnover, TOTAL_COGS: fin.totalCogs, GROSS_PROFIT: fin.grossProfit,
      TOTAL_LABOUR: fin.totalLabour, PRIME_COST: fin.primeCost, TOTAL_OPEX: fin.totalOpex,
      CONTROLLABLE_PROFIT: fin.controllableProfit, TOTAL_OCCUPANCY: fin.totalOccupancy,
      EBITDA: fin.ebitda, TOTAL_BELOW: fin.totalBelow, NET_PROFIT: fin.netProfitBeforeTax
    };
    let rowsHtml = "";
    let stripeIdx = 0;
    COA.forEach(row => {
      if (isNonPnlSectionRow(row)) return;
      if (row.type === "HEADER") {
        const cleanCat = stripCategoryCodeRange(row.label);
        rowsHtml += `<tr class="sec"><td colspan="2">${escapeHtml(cleanCat)}</td></tr>`;
        stripeIdx = 0;
      } else if (row.code) {
        if (fin.pilotActive && (row.sec === "REV" || row.sec === "COGS") && row.code !== "4010" && row.code !== "5010") {
          return;
        }
        const amt = fin.accTotals[row.code] || 0;
        const cnt = fin.accCounts[row.code] || 0;
        if (Math.abs(amt) < 0.005 && cnt === 0) return;
        const altCls = (stripeIdx++ % 2 === 1) ? "alt" : "";
        rowsHtml += `<tr class="${altCls}">
          <td>${escapeHtml(row.name)}</td>
          <td class="num">${fmtZar(amt)}</td>
        </tr>`;
      } else {
        const val = subValues[row.key] || 0;
        const cls = row.type === "FINAL" ? "final" : (row.type === "KPI" ? "kpi" : "sub");
        rowsHtml += `<tr class="${cls}">
          <td>${escapeHtml(row.label)}</td>
          <td class="num">${fmtZar(val)}</td>
        </tr>`;
      }
    });
    tableHtml = `<table>
      <thead><tr><th>Account / Category</th><th class="num" style="width:170px;">Amount (ZAR)</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>`;
  } else {
    if (typeof window.getMomExportModel !== "function") {
      win.close();
      alert("Month-over-Month module is not loaded. Ensure mom-view.js is included before excel-app.js.");
      return;
    }

    // Uses the exact Oct–Feb + FY YTD model (zero pre-Oct months, zero MoM comparison columns)
    const model = window.getMomExportModel();
    const { slots, resolvedCols, colSubtotals, fyLabel, pilotToggled } = model;

    title = `Sabino Canyon Spur - Month-over-Month Income Statement (${fyLabel})`;
    subtitle = `Generated: ${generatedDate}`;

    let thHtml = `<tr><th>Account / Category</th>`;
    slots.forEach(s => { thHtml += `<th class="num">${escapeHtml(s.shortLabel)}</th>`; });
    thHtml += `<th class="num">FY YTD</th></tr>`;

    let tbHtml = "";
    let stripeIdx = 0;
    let pendingHeader = null;

    COA.forEach(row => {
      if (isNonPnlSectionRow(row)) return;
      if (row.type === "HEADER") {
        pendingHeader = row;
        return;
      }
      if (row.code) {
        if (pilotToggled && (row.sec === "REV" || row.sec === "COGS") && row.code !== "4010" && row.code !== "5010") {
          return;
        }
        const isPilotCore = pilotToggled && (row.code === "4010" || row.code === "5010");
        const anyNonZero = resolvedCols.some(c => c.hasData && c.fin && Math.abs(c.fin.accTotals[row.code] || 0) >= 0.005);
        if (!isPilotCore && !anyNonZero) return;

        if (pendingHeader) {
          const cleanCat = typeof getMomDisplayLabel === "function"
            ? getMomDisplayLabel(pendingHeader)
            : stripCategoryCodeRange(pendingHeader.label);
          tbHtml += `<tr class="sec"><td colspan="${slots.length + 2}">${escapeHtml(cleanCat)}</td></tr>`;
          stripeIdx = 0;
          pendingHeader = null;
        }
      } else {
        pendingHeader = null;
      }

      const altCls = row.code && (stripeIdx++ % 2 === 1) ? "alt" : "";
      const cls = row.type === "FINAL" ? "final" : (row.type === "KPI" ? "kpi" : (row.type === "SUBTOTAL" ? "sub" : altCls));
      const lbl = typeof getMomDisplayLabel === "function"
        ? escapeHtml(getMomDisplayLabel(row))
        : (row.code ? escapeHtml(row.name) : escapeHtml(row.label));

      let rHtml = `<tr class="${cls}"><td>${lbl}</td>`;
      let ytd = 0;
      resolvedCols.forEach((col, i) => {
        const val = (col.hasData && col.fin)
          ? (row.code ? Number(col.fin.accTotals[row.code] || 0) : Number(colSubtotals[i][row.key] || 0))
          : 0;
        ytd += val;
        rHtml += `<td class="num">${fmtZar(val)}</td>`;
      });
      rHtml += `<td class="num">${fmtZar(ytd)}</td></tr>`;
      tbHtml += rHtml;

      // Include FOOD COST (%) KPI row right below GROSS PROFIT (GP)
      if (row.key === "GROSS_PROFIT") {
        let fcHtml = `<tr class="foodcost"><td>FOOD COST (%)</td>`;
        let ytdCogs = 0;
        let ytdTurn = 0;
        resolvedCols.forEach(col => {
          const mCogs = (col.hasData && col.fin) ? Number(col.fin.totalCogs || 0) : 0;
          const mTurn = (col.hasData && col.fin) ? Number(col.fin.netTurnover || 0) : 0;
          ytdCogs += mCogs;
          ytdTurn += mTurn;
          const pctStr = mTurn > 0 ? ((mCogs / mTurn) * 100).toFixed(2) + "%" : "0.00%";
          fcHtml += `<td class="num">${pctStr}</td>`;
        });
        const ytdFcStr = ytdTurn > 0 ? ((ytdCogs / ytdTurn) * 100).toFixed(2) + "%" : "0.00%";
        fcHtml += `<td class="num">${ytdFcStr}</td></tr>`;
        tbHtml += fcHtml;
      }
    });

    tableHtml = `<table><thead>${thHtml}</thead><tbody>${tbHtml}</tbody></table>`;
  }

  const pageCss = isMom
    ? "@page { size: A4 landscape; margin: 10mm; }"
    : "@page { size: A4 portrait; margin: 16mm; }";
  const subHtml = subtitle ? `<p>${escapeHtml(subtitle)}</p>` : "";
  const badgeHtml = isMom ? "" : `<div class="badge">SABINO CANYON SPUR</div>`;

  win.document.open();
  win.document.write(`<!DOCTYPE html><html><head><title>${escapeHtml(title)}</title>
    <style>
      ${pageCss}
      * {
        box-sizing: border-box;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      body {
        font-family: Calibri, "Segoe UI", Roboto, Arial, sans-serif;
        color: #1e293b;
        font-size: ${isMom ? "9.5px" : "10.5px"};
        margin: 0;
        padding: ${isMom ? "10px 12px" : "14px 18px"};
        background: #ffffff;
      }
      .hdr {
        background: #1B365D;
        color: #ffffff;
        ${isMom ? "" : "border-bottom: 4px solid #C8102E; border-radius: 6px 6px 0 0;"}
        padding: ${isMom ? "10px 14px" : "12px 16px"};
        margin-bottom: ${isMom ? "10px" : "12px"};
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .hdr h1 {
        font-size: ${isMom ? "14px" : "16px"};
        font-weight: 700;
        color: #ffffff;
        margin: 0;
      }
      .hdr p {
        font-size: 9.5px;
        color: #FDE68A;
        margin: 4px 0 0;
      }
      .badge {
        background: #C8102E;
        color: #ffffff;
        border: 1.5px solid #E08A1E;
        font-weight: 800;
        padding: 5px 10px;
        border-radius: 4px;
        font-size: 9.5px;
        letter-spacing: 0.05em;
        white-space: nowrap;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      th {
        background: #C8102E;
        color: #ffffff;
        text-align: left;
        padding: ${isMom ? "6px 8px" : "7px 10px"};
        font-size: ${isMom ? "9.5px" : "10px"};
        font-weight: 700;
        border-bottom: 2px solid #E08A1E;
      }
      td {
        padding: ${isMom ? "4.5px 8px" : "5.5px 10px"};
        border-bottom: 1px solid #E2E8F0;
      }
      tr.alt td {
        background: #F8FAFC;
      }
      .num {
        text-align: right;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      tr.sec td {
        background: #1B365D;
        color: #ffffff;
        font-weight: 700;
        font-size: ${isMom ? "9.5px" : "9.5px"};
        padding: ${isMom ? "5px 8px" : "6px 10px"};
        border-top: 1px solid #1B365D;
        border-bottom: 1px solid #E08A1E;
      }
      tr.sub td {
        background: #E6ECF5;
        color: #1B365D;
        font-weight: 700;
        border-top: 1px solid #94A3B8;
        border-bottom: 1px solid #1B365D;
      }
      tr.kpi td {
        background: #FEF3C7;
        color: #78350F;
        font-weight: 700;
        border-top: 1px solid #E08A1E;
        border-bottom: 2px solid #E08A1E;
      }
      tr.foodcost td {
        background: #FDEADA;
        color: #78350F;
        font-weight: 700;
        border-top: 1px solid #E08A1E;
        border-bottom: 2px solid #E08A1E;
      }
      tr.final td {
        background: #C8102E;
        color: #ffffff;
        font-weight: 700;
        font-size: ${isMom ? "10px" : "11px"};
        border-top: 2px solid #1B365D;
        border-bottom: 3px double #1B365D;
      }
    </style></head><body>
    <div class="hdr">
      <div>
        <h1>${escapeHtml(title)}</h1>
        ${subHtml}
      </div>
      ${badgeHtml}
    </div>
    ${tableHtml}
    <script>
      (function() {
        var printed = false;
        function triggerPrint() {
          if (printed) return;
          printed = true;
          window.focus();
          window.print();
        }
        window.onload = triggerPrint;
        setTimeout(triggerPrint, 250);
      })();
    <\/script>
  </body></html>`);
  win.document.close();
}

// ============================================================================
// 11. CSV / EXCEL FILE UPLOAD HANDLERS
// ============================================================================
function parseCsvTextToGrid(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { cell += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { cell += ch; }
    } else {
      if (ch === '"') { inQuotes = true; }
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\r" && next === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; i++; }
      else if (ch === "\n" || ch === "\r") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else { cell += ch; }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function handleUploadedFile(file) {
  if (!file) return;
  const ext = file.name.split(".").pop().toLowerCase();

  if (ext === "csv") {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const grid = parseCsvTextToGrid(e.target.result);
        activeReport = parse2DGridToReport(grid, file.name);
        autoSaveActiveState();
        renderAll();
        showToast(`Loaded "${file.name}" (${activeReport.items.length} lines mapped)`);
      } catch (err) {
        alert("CSV Parse Error: " + err.message);
      }
    };
    reader.readAsText(file);
  } else if (ext === "xlsx" || ext === "xls") {
    if (typeof XLSX === "undefined") {
      alert("Excel binary parser requires internet connection to load SheetJS CDN, or save your sheet as .CSV first.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const firstSheet = wb.Sheets[wb.SheetNames[0]];
        const grid = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" });
        activeReport = parse2DGridToReport(grid, file.name);
        autoSaveActiveState();
        renderAll();
        showToast(`Loaded Excel "${file.name}" (${activeReport.items.length} lines mapped)`);
      } catch (err) {
        alert("Excel Parse Error: " + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
  } else {
    alert("Please upload a .csv, .xlsx, or .xls Management Report.");
  }
}

// ============================================================================
// 12. EVENT LISTENERS & APPLICATION STARTUP (NULL-SAFE DOM BINDINGS)
// ============================================================================
function bindEl(id, evt, fn) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(evt, fn);
  return el;
}

document.addEventListener("DOMContentLoaded", () => {
  loadStorage();
  updateRuleBadge();
  renderSnapshotDropdown();

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      const panel = document.getElementById(btn.dataset.tab);
      if (panel) panel.classList.add("active");
    });
  });

  // File upload (supports both csvFileInput and legacy fileInput IDs)
  const onFileChosen = (e) => {
    if (e.target && e.target.files && e.target.files[0]) {
      handleUploadedFile(e.target.files[0]);
      e.target.value = "";
    }
  };
  bindEl("csvFileInput", "change", onFileChosen);
  bindEl("fileInput", "change", onFileChosen);

  const dz = document.getElementById("dropzone");
  window.addEventListener("dragover", (e) => {
    e.preventDefault();
    if (dz) dz.classList.add("dragover");
  });
  window.addEventListener("dragleave", (e) => {
    if (e.relatedTarget === null && dz) dz.classList.remove("dragover");
  });
  window.addEventListener("drop", (e) => {
    e.preventDefault();
    if (dz) dz.classList.remove("dragover");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadedFile(e.dataTransfer.files[0]);
    }
  });

  bindEl("reportPeriodInput", "change", (e) => {
    if (!activeReport || !e.target.value) return;
    activeReport.period = e.target.value;
    autoSaveActiveState();
    renderSnapshotDropdown();
    if (typeof renderMomTab === "function") renderMomTab();
    showToast(`Assigned reporting period ${activeReport.period}`);
  });

  bindEl("chkPilotMode", "change", (e) => {
    if (!activeReport) return;
    activeReport.pilotMode = e.target.checked;
    autoSaveActiveState();
    renderAll();
    const rentVal = Number(activeReport.pilotTurnoverExVat || 0) * 0.07;
    showToast(activeReport.pilotMode
      ? `Pilot POS Mode ON — Base Rent (7%) auto-set to ${fmtZar(rentVal)}`
      : "Pilot POS Mode OFF — Using Management Report Income, COGS & Rent");
  });

  const pilotTurnoverInput = bindEl("pilotTurnoverInput", "change", (e) => {
    if (!activeReport) return;
    const parsed = parseUserAmount(e.target.value);
    if (parsed === null) {
      showToast("Invalid Pilot Turnover amount entered");
      e.target.value = Number(activeReport.pilotTurnoverExVat || 0).toFixed(2);
      return;
    }
    activeReport.pilotTurnoverExVat = parsed;
    if (Math.abs(parsed) >= 0.005 && !activeReport.pilotMode) {
      activeReport.pilotMode = true;
    }
    autoSaveActiveState();
    renderAll();
    showToast(`Set Pilot Turnover (Excl. VAT) to ${fmtZar(parsed)} — Base Rent (7%) auto-set to ${fmtZar(parsed * 0.07)}`);
  });
  if (pilotTurnoverInput) {
    pilotTurnoverInput.addEventListener("focus", function() { this.select(); });
    pilotTurnoverInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        pilotTurnoverInput.dispatchEvent(new Event("change"));
        const cogsEl = document.getElementById("pilotCogsInput");
        if (cogsEl) { cogsEl.focus(); cogsEl.select(); }
      }
    });
  }

  const pilotCogsInput = bindEl("pilotCogsInput", "change", (e) => {
    if (!activeReport) return;
    const parsed = parseUserAmount(e.target.value);
    if (parsed === null) {
      showToast("Invalid Pilot Cost of Sales amount entered");
      e.target.value = Number(activeReport.pilotCogsExVat || 0).toFixed(2);
      return;
    }
    activeReport.pilotCogsExVat = parsed;
    if (Math.abs(parsed) >= 0.005 && !activeReport.pilotMode) {
      activeReport.pilotMode = true;
    }
    autoSaveActiveState();
    renderAll();
    showToast(`Set Pilot Cost of Sales (Excl. VAT) to ${fmtZar(parsed)}`);
  });
  if (pilotCogsInput) {
    pilotCogsInput.addEventListener("focus", function() { this.select(); });
    pilotCogsInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        pilotCogsInput.dispatchEvent(new Event("change"));
        pilotCogsInput.blur();
      }
    });
  }

  bindEl("btnLoadSample", "click", () => {
    const grid = parseCsvTextToGrid(SAMPLE_CSV_DATA);
    activeReport = parse2DGridToReport(grid, "Management_Report.csv (Sample)");
    autoSaveActiveState();
    renderAll();
    showToast("Loaded sample Management_Report.csv");
  });

  bindEl("btnSaveSnapshot", "click", () => {
    if (!activeReport) return;
    const defaultLabel = activeReport.name.replace(/\s*\(Sample\)$/i, "");
    const label = prompt("Enter a name for this saved monthly snapshot (e.g., '2026-11 November P&L'):", defaultLabel);
    if (!label) return;
    const snapId = "snap_" + normKey(label).replace(/[^a-z0-9]/g, "_");
    activeReport.id = snapId;
    activeReport.name = label.trim();
    activeReport.savedAt = new Date().toISOString();
    savedSnapshots[snapId] = JSON.parse(JSON.stringify(activeReport));
    persistSnapshots();
    autoSaveActiveState();
    renderAll();
    showToast(`Saved "${activeReport.name}" (${activeReport.period}) to browser localStorage`);
  });

  bindEl("savedReportsSelect", "change", (e) => {
    const id = e.target.value;
    if (id && savedSnapshots[id]) {
      activeReport = sanitizeReport(JSON.parse(JSON.stringify(savedSnapshots[id])));
      localStorage.setItem(LS_KEYS.ACTIVE_ID, id);
      autoSaveActiveState();
      renderAll();
      showToast(`Loaded snapshot: ${activeReport.name}`);
    }
  });

  bindEl("btnDeleteSnapshot", "click", () => {
    if (!activeReport || !savedSnapshots[activeReport.id]) {
      showToast("Current report is not saved in snapshots.");
      return;
    }
    if (!confirm(`Delete saved snapshot "${activeReport.name}" from browser storage?`)) return;
    delete savedSnapshots[activeReport.id];
    persistSnapshots();
    const grid = parseCsvTextToGrid(SAMPLE_CSV_DATA);
    activeReport = parse2DGridToReport(grid, "Management_Report.csv (Sample)");
    autoSaveActiveState();
    renderAll();
    showToast("Snapshot deleted");
  });

  // P&L filters & drill-down expand/collapse
  bindEl("chkHideZero", "change", () => renderPnlTab(computeFinancials()));
  bindEl("vatModeSelect", "change", renderAll);
  bindEl("btnExpandAll", "click", () => {
    document.querySelectorAll("#pnlTableBody tr[data-drill-parent], #pnlTableBody .drill-row").forEach(r => {
      r.style.display = "";
    });
    if (typeof expandedAccounts !== "undefined" && expandedAccounts instanceof Set) {
      COA.forEach(r => { if (r.code) expandedAccounts.add(r.code); });
      renderPnlTab(computeFinancials());
    }
  });
  bindEl("btnCollapseAll", "click", () => {
    document.querySelectorAll("#pnlTableBody tr[data-drill-parent], #pnlTableBody .drill-row").forEach(r => {
      r.style.display = "none";
    });
    if (typeof expandedAccounts !== "undefined" && expandedAccounts instanceof Set) {
      expandedAccounts.clear();
      renderPnlTab(computeFinancials());
    }
  });

  // Audit & COA search filters
  bindEl("auditSearch", "input", () => renderAuditTab(computeFinancials()));
  bindEl("auditSectionFilter", "change", () => renderAuditTab(computeFinancials()));
  bindEl("auditStatusFilter", "change", () => renderAuditTab(computeFinancials()));
  bindEl("coaSearch", "input", () => renderCoaTab(computeFinancials()));
  bindEl("coaSectionFilter", "change", () => renderCoaTab(computeFinancials()));

  // Month-over-Month (Oct–Feb) controls & exports
  bindEl("momStartYearSelect", "change", renderMomTab);
  bindEl("momCycleSelect", "change", renderMomTab);
  bindEl("momFySelect", "change", renderMomTab);
  bindEl("btnResetMomOverrides", "click", () => {
    momSlotOverrides = {};
    if (typeof persistMomOverrides === "function") persistMomOverrides();
    renderMomTab();
    showToast("Reset all Month-over-Month slots to Auto-Match");
  });
  bindEl("btnExportMomExcel", "click", exportMomWorkbook);
  bindEl("btnExportMomXlsx", "click", exportMomWorkbook);
  bindEl("btnExportMomPdf", "click", () => exportStatementPdf("MOM"));

  // Split Modal controls
  const splitBackdrop = document.getElementById("splitModalBackdrop");
  const closeSplitModal = () => { if (splitBackdrop) splitBackdrop.classList.remove("open"); };
  bindEl("btnCloseSplitModal", "click", closeSplitModal);
  bindEl("btnCancelSplit", "click", closeSplitModal);
  if (splitBackdrop) {
    splitBackdrop.addEventListener("click", (e) => { if (e.target === splitBackdrop) closeSplitModal(); });
  }

  const addSplitRowHandler = () => {
    const parent = activeReport.items.find(x => x.id === activeSplitParentId);
    splitDraftRows.push({
      vendor: parent ? `${parent.vendor} — Split ${splitDraftRows.length + 1}` : "Split Line",
      amount: 0,
      code: "7210"
    });
    renderSplitModal();
  };
  bindEl("btnAddSplitRow", "click", addSplitRowHandler);
  bindEl("btnAddSplitSubRow", "click", addSplitRowHandler);

  const loadTemplateHandler = () => {
    const tplId = document.getElementById("splitTemplateSelect")?.value;
    if (!tplId) { showToast("Select a saved split template first"); return; }
    applyTemplateToDraft(tplId);
  };
  bindEl("btnLoadSplitTemplate", "click", loadTemplateHandler);
  bindEl("btnApplySplitTemplate", "click", loadTemplateHandler);

  bindEl("btnDeleteSplitTemplate", "click", () => {
    const tplId = document.getElementById("splitTemplateSelect")?.value;
    if (!tplId || !splitTemplates[tplId]) { showToast("Select a saved split template to delete"); return; }
    const name = splitTemplates[tplId].name;
    if (!confirm(`Delete saved split template "${name}"?`)) return;
    delete splitTemplates[tplId];
    persistSplitTemplates();
    renderSplitTemplatesDropdown("");
    const hintEl = document.getElementById("splitTemplateLoadedHint");
    if (hintEl) hintEl.textContent = "";
    renderAuditTab(computeFinancials());
    showToast(`Deleted split template "${name}"`);
  });
  bindEl("btnSaveSplitTemplate", "click", saveCurrentSplitAsTemplate);
  bindEl("btnApplySplit", "click", applySplitModal);
  bindEl("btnConfirmSplit", "click", applySplitModal);

  // Add Manual Line Modal controls
  const addBackdrop = document.getElementById("addLineModalBackdrop");
  const closeAddModal = () => { if (addBackdrop) addBackdrop.classList.remove("open"); };
  bindEl("btnAddAuditLine", "click", openAddLineModal);
  bindEl("btnOpenAddLine", "click", openAddLineModal);
  bindEl("btnCloseAddLineModal", "click", closeAddModal);
  bindEl("btnCloseAddModal", "click", closeAddModal);
  bindEl("btnCancelAddLine", "click", closeAddModal);
  if (addBackdrop) {
    addBackdrop.addEventListener("click", (e) => { if (e.target === addBackdrop) closeAddModal(); });
  }
  bindEl("btnConfirmAddLine", "click", confirmAddNewLine);

  // Main P&L Excel & PDF Export buttons
  bindEl("btnExportExcel", "click", exportThreeTabWorkbook);
  bindEl("btnExportXlsx", "click", exportThreeTabWorkbook);
  bindEl("btnExportPdf", "click", () => exportStatementPdf("PNL"));

  // Vendor Rules Modal controls
  const rulesModal = document.getElementById("rulesModalBackdrop");
  const openRulesModal = () => {
    renderRulesModalTable();
    if (rulesModal) rulesModal.classList.add("open");
  };
  const closeRulesModal = () => { if (rulesModal) rulesModal.classList.remove("open"); };
  bindEl("btnManageRules", "click", openRulesModal);
  bindEl("btnRulesModal", "click", openRulesModal);
  bindEl("btnCloseRulesModal", "click", closeRulesModal);
  bindEl("btnCloseModal", "click", closeRulesModal);
  if (rulesModal) {
    rulesModal.addEventListener("click", (e) => { if (e.target === rulesModal) closeRulesModal(); });
  }

  const exportJsonHandler = () => {
    const payload = { exportedAt: new Date().toISOString(), customRules, splitTemplates, savedSnapshots, momSlotOverrides };
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), "Sabino_Canyon_Spur_PnL_Backup.json");
  };
  bindEl("btnExportRules", "click", exportJsonHandler);
  bindEl("btnExportJson", "click", exportJsonHandler);

  const importJsonHandler = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed.customRules) {
          Object.keys(parsed.customRules).forEach(k => {
            if (parsed.customRules[k] && parsed.customRules[k].code) {
              parsed.customRules[k].code = migrateLegacyCode(parsed.customRules[k].code);
            }
          });
          customRules = { ...customRules, ...parsed.customRules };
        }
        if (parsed.splitTemplates) {
          Object.values(parsed.splitTemplates).forEach(tpl => {
            if (tpl && Array.isArray(tpl.rows)) {
              tpl.rows.forEach(r => { r.code = migrateLegacyCode(r.code); });
            }
          });
          splitTemplates = { ...splitTemplates, ...parsed.splitTemplates };
        }
        if (parsed.savedSnapshots) {
          Object.keys(parsed.savedSnapshots).forEach(id => sanitizeReport(parsed.savedSnapshots[id]));
          savedSnapshots = { ...savedSnapshots, ...parsed.savedSnapshots };
        }
        if (parsed.momSlotOverrides) {
          momSlotOverrides = { ...momSlotOverrides, ...parsed.momSlotOverrides };
        }
        persistRules();
        persistSplitTemplates();
        persistSnapshots();
        persistMomOverrides();
        renderRulesModalTable();
        renderAll();
        showToast("Backup restored successfully!");
      } catch (err) {
        alert("Invalid JSON backup file.");
      }
    };
    reader.readAsText(f);
    e.target.value = "";
  };
  bindEl("importRulesInput", "change", importJsonHandler);
  bindEl("jsonImportInput", "change", importJsonHandler);

  const clearRulesHandler = () => {
    if (!confirm("Reset all custom vendor overrides back to defaults?")) return;
    customRules = {};
    persistRules();
    renderRulesModalTable();
    renderAll();
    showToast("Custom vendor rules cleared");
  };
  bindEl("btnClearRules", "click", clearRulesHandler);
  bindEl("btnResetRules", "click", clearRulesHandler);

  let domEnhanceScheduled = false;
  const domEnhancer = new MutationObserver(() => {
    if (domEnhanceScheduled) return;
    domEnhanceScheduled = true;
    requestAnimationFrame(() => {
      domEnhanceScheduled = false;
      categorizeAllGlDropdowns(document);
      enhanceVendorReviewRows();
    });
  });
  domEnhancer.observe(document.body, { childList: true, subtree: true });

  let booted = false;
  try {
    const draftRaw = localStorage.getItem(LS_KEYS.WORKING_DRAFT);
    if (draftRaw) {
      const parsedDraft = JSON.parse(draftRaw);
      if (parsedDraft && Array.isArray(parsedDraft.items) && parsedDraft.items.length > 0) {
        activeReport = sanitizeReport(parsedDraft);
        booted = true;
      }
    }
  } catch (e) { console.warn("Could not restore working draft", e); }

  if (!booted) {
    const lastId = localStorage.getItem(LS_KEYS.ACTIVE_ID);
    if (lastId && savedSnapshots[lastId]) {
      activeReport = sanitizeReport(JSON.parse(JSON.stringify(savedSnapshots[lastId])));
    } else {
      const grid = parseCsvTextToGrid(SAMPLE_CSV_DATA);
      activeReport = parse2DGridToReport(grid, "Management_Report.csv (Sample)");
    }
  }
  autoSaveActiveState();
  renderAll();
  categorizeAllGlDropdowns(document);
  enhanceVendorReviewRows();
});
