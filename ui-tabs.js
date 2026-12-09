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
      originalAmount: isBalanced ? amt : (i === 0 ? Math.round((amt + remaining) * 100) / 100 : amt),
      code: r.code,
      note: `Split from ${parent.id} (${parent.vendor}, Orig: ${fmtZar(parent.amount)}) → ${r.code} (${acc ? acc.name : r.code})`,
      autoMatched: true,
      manualOverride: true,
      confirmedReview: true,
      isVarianceRow: false,
      isSplitChild: true
    };
  });
