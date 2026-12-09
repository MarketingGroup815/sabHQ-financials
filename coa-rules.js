// ============================================================================
// 1. 2026 SPUR USAR CHART OF ACCOUNTS & VENDOR AUTO-MAPPING RULES
// ============================================================================
const COA = [
  // 1. REVENUE (4000–4999)
  { type: "HEADER", label: "1. REVENUE (4000–4999)" },
  { code: "4010", name: "Food & Beverage Sales (POS)", sec: "REV", group: "Revenue", vatable: true, keywords: "sales, turnover, pos, food sales, beverage sales, cash sales, card sales, eft sales, z-read" },
  { code: "4020", name: "Third-Party Delivery Sales (Mr D / Uber Eats)", sec: "REV", group: "Revenue", vatable: true, keywords: "mr d, mrd, uber eats, ubereats, bolt food, delivery sales" },
  { code: "4030", name: "Functions, Platters & Takeaway Sales", sec: "REV", group: "Revenue", vatable: true, keywords: "function, platter, catering, takeaway, voucher redeemed" },
  { code: "4040", name: "Staff Meals & Complimentary Recoveries", sec: "REV", group: "Revenue", vatable: true, keywords: "staff meal recovery, promo recovery" },
  { code: "4090", name: "Sundry Operating Income & Rebates", sec: "REV", group: "Revenue", vatable: true, keywords: "rebate, sundry income, supplier incentive, commission received" },
  { key: "NET_TURNOVER", label: "NET TURNOVER", type: "SUBTOTAL", sec: "REV" },

  // 2. COST OF SALES / COGS (5000–5999)
  { type: "HEADER", label: "2. COST OF SALES / COGS (5000–5999)" },
  { code: "5010", name: "Cost of Sales - Food (Proteins, Dry & Groceries)", sec: "COGS", group: "COGS", vatable: true, keywords: "bidfood, sirloin, karan beef, mccain, tiger brands, food, meat, ribs, steak, chicken, burger, dry goods, groceries, sauces, spices" },
  { code: "5020", name: "Cost of Sales - Beverages, Soft Drinks & Liquor", sec: "COGS", group: "COGS", vatable: true, keywords: "coca cola, coke, abi, sab, south african breweries, distell, heineken, beverage, soft drink, juice, wine, beer, liquor, bar stock" },
  { code: "5030", name: "Cost of Sales - Fresh Produce, Fruit & Veg", sec: "COGS", group: "COGS", vatable: false, keywords: "fruit and veg, fresh produce, market produce, vegetables, salad, potatoes, tomatoes" },
  { code: "5040", name: "Cost of Sales - Dairy, Bakery & Coffee Beans", sec: "COGS", group: "COGS", vatable: true, keywords: "clover, parmalat, lancewood, dairy, milk, cheese, ice cream, bakery, bread, rolls, coffee beans, ciro" },
  { code: "5050", name: "Cost of Sales - Takeaway Packaging & Consumables", sec: "COGS", group: "COGS", vatable: true, keywords: "packaging, takeaway boxes, detpak, huhtamaki, serviettes, straws, foil, cling wrap, carrier bags" },
  { code: "5090", name: "Stock Adjustments, Wastage & Variance", sec: "COGS", group: "COGS", vatable: true, keywords: "stock variance, wastage, spoilage, stock adjustment" },
  { key: "TOTAL_COGS", label: "TOTAL COST OF SALES (COGS)", type: "SUBTOTAL", sec: "COGS" },
  { key: "GROSS_PROFIT", label: "GROSS PROFIT (GP)", type: "KPI" },

  // 3. LABOUR & PEOPLE COSTS (6000–6999)
  { type: "HEADER", label: "3. LABOUR & PEOPLE COSTS (6000–6999)" },
  { code: "6010", name: "Management Salaries & Store Bonuses", sec: "LABOUR", group: "Labour", vatable: false, keywords: "management salary, manager salaries, store manager, management bonus" },
  { code: "6020", name: "Kitchen / BOH Wages & Overtime", sec: "LABOUR", group: "Labour", vatable: false, keywords: "kitchen wages, boh wages, chef, grillers, scullery, kitchen overtime" },
  { code: "6030", name: "Front of House / FOH & Waitron Wages", sec: "LABOUR", group: "Labour", vatable: false, keywords: "foh wages, waitron, host, bartender, cashier wages, front of house" },
  { code: "6040", name: "Casual, Temp & Peak-Shift Labour", sec: "LABOUR", group: "Labour", vatable: false, keywords: "casual wages, temp staff, extra shift, holiday staff" },
  { code: "6050", name: "Leave Pay, 13th Cheque & Notice Provisions", sec: "LABOUR", group: "Labour", vatable: false, keywords: "leave pay, annual leave, bonus provision, notice pay" },
  { code: "6110", name: "Statutory Payroll Contributions (PAYE / UIF / SDL)", sec: "LABOUR", group: "Labour", vatable: false, keywords: "paye, uif, sdl, emp201, sars payroll" },
  { code: "6120", name: "Staff Medical, Pension & Group Benefits", sec: "LABOUR", group: "Labour", vatable: false, keywords: "pension, provident, medical aid, staff benefit, funeral cover" },
  { code: "6210", name: "Staff Meals & Refreshments", sec: "LABOUR", group: "Labour", vatable: true, keywords: "staff meal, crew meal, staff food, staff tea" },
  { code: "6220", name: "Staff Transport & Late-Shift Shuttles", sec: "LABOUR", group: "Labour", vatable: false, keywords: "staff transport, uber, bolt, taxi, shuttle, late shift transport" },
  { code: "6230", name: "Staff Uniforms & Kitchen PPE", sec: "LABOUR", group: "Labour", vatable: true, keywords: "alligator uniforms, uniform, apron, chef jacket, safety shoes, ppe, name badge" },
  { code: "6240", name: "Staff Training, LMS & Recruitment", sec: "LABOUR", group: "Labour", vatable: true, keywords: "lms, training, spur academy, recruitment, background check, polygraph" },
  { code: "6290", name: "Staff Welfare, First Aid & Incentives", sec: "LABOUR", group: "Labour", vatable: true, keywords: "staff welfare, first aid, staff party, staff incentive" },
  { key: "TOTAL_LABOUR", label: "TOTAL LABOUR & PEOPLE COSTS", type: "SUBTOTAL", sec: "LABOUR" },
  { key: "PRIME_COST", label: "PRIME COST (COGS + LABOUR)", type: "KPI" },

  // 4. CONTROLLABLE OPERATING EXPENSES (7000–7999)
  { type: "HEADER", label: "4. CONTROLLABLE OPERATING EXPENSES (7000–7999)" },
  { code: "7010", name: "Spur Franchise Royalties", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "spur royalty, franchise fee, spur group royalty" },
  { code: "7020", name: "Spur National Marketing Fund", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "national marketing, spur advertising, marketing levy" },
  { code: "7030", name: "Local Store Marketing (LSM), Promotions & Sponsorships", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "lsm, local store marketing, flyer, voucher, facebook ads, meta ads, promotion, birthday" },
  { code: "7110", name: "Third-Party Delivery Commissions (Mr D / Uber Eats)", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "mr d commission, uber eats commission, delivery commission, aggregator fee" },
  { code: "7120", name: "Customer Vouchers, Discounts & Loyalty Fees", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "loyalty fee, spur family card, secret tribe, voucher fee" },
  { code: "7130", name: "Menus, Table Talkers & Point-of-Sale Print", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "menu print, menus, table talker, kids menu, colouring" },
  { code: "7140", name: "Guest Entertainment, Balloons & Play Canyon", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "play canyon, balloons, face paint, kids entertainment, arcade" },
  { code: "7210", name: "Electricity & Prepaid Power", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "electricity, eskom, prepaid power, electric" },
  { code: "7220", name: "LP Gas & Kitchen Fuel (incl. EasiShoppe)", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "easishoppe, lp gas, gas refill, afrox, easigas, kitchen gas" },
  { code: "7230", name: "Water, Sewerage & Refuse Removal", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "water, sewerage, refuse, waste removal, municipality, rates and water" },
  { code: "7240", name: "Generator Diesel, Oil & Backup Power Fuel", sec: "OPEX", group: "Operating Expenses", vatable: false, keywords: "diesel, generator, petrol, fuel, engen, shell, bp, caltex, astron" },
  { code: "7250", name: "Telecommunications, Fibre Internet & Airtime", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "telkom, vodacom, mtn, cell c, fibre, internet, wifi, airtime, data" },
  { code: "7310", name: "Cleaning Chemicals, Hygiene & Washroom Services", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "cleaning, chemicals, steiner, initial hygiene, sanitizer, detergent, soap, paper towel" },
  { code: "7320", name: "Pest Control & Grease Trap Servicing", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "pest control, rentokil, flick, grease trap, fat trap, extraction clean" },
  { code: "7330", name: "Security, Armed Response & Cash-in-Transit", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "security, armed response, adt, fidelity, g4s, cash in transit, cit" },
  { code: "7340", name: "Repairs & Maintenance (Kitchen, Coldroom & Store)", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "repairs, maintenance, refrigeration, coldroom, aircon, plumber, electrician, hardware, builders" },
  { code: "7350", name: "Crockery, Cutlery, Glassware & Smallwares", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "crockery, cutlery, glassware, plates, mugs, kitchen utensils, smallwares" },
  { code: "7410", name: "Printing, Stationery & Till Rolls", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "stationery, waltons, till rolls, thermal paper, ink, toner, printing" },
  { code: "7420", name: "POS Software, IT Support & Subscriptions", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "pilot software, pilot pos, it support, software license, xero, zoho, google workspace" },
  { code: "7430", name: "Accounting, Bookkeeping & Labour Consulting", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "accounting, bookkeeping, audit fee, labour consulting, hr consulting, legal fee" },
  { code: "7440", name: "Music Licences (SAMRO / SAMPRA) & TV Subscriptions", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "samro, sampra, dstv, multichoice, music license, tv license" },
  { code: "7450", name: "Health, Safety, Fire & Liquor Licence Fees", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "liquor license, health certificate, fire extinguisher, safety compliance, cipc" },
  { code: "7460", name: "Bank Charges & Card Merchant Commissions", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "bank charges, card commission, merchant fee, yoco, speedpoint, fnb, nedbank, standard bank, absa, capitec" },
  { code: "7470", name: "Delivery Motor Vehicle / Scooter Running Costs", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "scooter, bike maintenance, delivery vehicle, license disc" },
  { code: "7480", name: "General & Sundry Store Expenses (Review)", sec: "OPEX", group: "Operating Expenses", vatable: true, keywords: "sundry, general expense, miscellaneous, petty cash" },
  { code: "7490", name: "Donations & Charity (Spur Foundation / Full Tummy Fund)", sec: "OPEX", group: "Operating Expenses", vatable: false, keywords: "spurfound, spur foundation, full tummy fund, ftf, donation, charity" },
  { key: "TOTAL_OPEX", label: "TOTAL CONTROLLABLE OPERATING EXPENSES", type: "SUBTOTAL", sec: "OPEX" },
  { key: "CONTROLLABLE_PROFIT", label: "CONTROLLABLE PROFIT", type: "SUBTOTAL" },

  // 5. OCCUPANCY & FIXED OVERHEADS (8000–8499)
  { type: "HEADER", label: "5. OCCUPANCY & FIXED OVERHEADS (8000–8499)" },
  { code: "8010", name: "Base Store Rental", sec: "OCC", group: "Occupancy", vatable: true, keywords: "base rent, store rental, premises rent, lease rental, market rent" },
  { code: "8020", name: "Turnover Rental Clause", sec: "OCC", group: "Occupancy", vatable: true, keywords: "turnover rent, percentage rent" },
  { code: "8030", name: "Mall Operating Costs, Common Area & Ops Levy", sec: "OCC", group: "Occupancy", vatable: true, keywords: "operating costs, ops levy, common area, mall levy, cid levy" },
  { code: "8040", name: "Mall Marketing & Promotions Levy", sec: "OCC", group: "Occupancy", vatable: true, keywords: "mall marketing, centre marketing, promotions levy" },
  { code: "8050", name: "Property Rates, Municipal Levies & Storage", sec: "OCC", group: "Occupancy", vatable: false, keywords: "property rates, assessment rates, storeroom, storage rent" },
  { code: "8110", name: "Commercial Store & Public Liability Insurance", sec: "OCC", group: "Occupancy", vatable: true, keywords: "insurance, santam, hollard, outsurance, mutual and federal, bryte, policy" },
  { code: "8120", name: "Equipment & POS Hardware Rentals / Leases", sec: "OCC", group: "Occupancy", vatable: true, keywords: "equipment rental, copier rental, dishwasher rental, machine lease, pos rental" },
  { code: "8130", name: "Depreciation & Amortization", sec: "OCC", group: "Occupancy", vatable: false, keywords: "depreciation, amortization" },
  { key: "TOTAL_OCCUPANCY", label: "TOTAL OCCUPANCY & FIXED OVERHEADS", type: "SUBTOTAL", sec: "OCC" },
  { key: "EBITDA", label: "EBITDA", type: "KPI" },

  // 6. NON-OPERATING & FINANCE COSTS (8500–8999)
  { type: "HEADER", label: "6. NON-OPERATING & FINANCE COSTS (8500–8999)" },
  { code: "8510", name: "Interest Paid on Loans & Overdraft", sec: "BELOW", group: "Non-Operating", vatable: false, keywords: "interest paid, overdraft interest, finance charge" },
  { code: "8520", name: "Interest Received", sec: "BELOW", group: "Non-Operating", vatable: false, keywords: "interest received, credit interest" },
  { code: "8530", name: "Management / Head-Office Admin Fees", sec: "BELOW", group: "Non-Operating", vatable: true, keywords: "management fee, head office fee, admin charge" },
  { code: "8540", name: "Cash Overs / Shorts & Till Variances", sec: "BELOW", group: "Non-Operating", vatable: false, keywords: "cash short, cash over, till variance, float difference" },
  { code: "8590", name: "Once-Off Restructuring & Non-Operating Costs", sec: "BELOW", group: "Non-Operating", vatable: true, keywords: "once off, restructuring, penalty, fine" },
  { key: "TOTAL_BELOW", label: "TOTAL NON-OPERATING & FINANCE COSTS", type: "SUBTOTAL", sec: "BELOW" },
  { key: "NET_PROFIT", label: "NET PROFIT BEFORE TAX (P&L)", type: "FINAL" },

  // 7. BALANCE SHEET & EXCLUDED ITEMS (NON-P&L)
  { type: "HEADER", label: "7. BALANCE SHEET & EXCLUDED ITEMS (NON-P&L)" },
  { code: "BS-VAT", name: "SARS VAT Control / Payments & Refunds (Balance Sheet)", sec: "BS", group: "Balance Sheet", vatable: false, keywords: "sars vat, vat201, vat payment, vat refund, receiver of revenue" },
  { code: "BS-CAP", name: "Capital Expenditure / Equipment & Fit-Out (Balance Sheet)", sec: "BS", group: "Balance Sheet", vatable: true, keywords: "capex, capital expenditure, new equipment, revamp, fitout" },
  { code: "BS-LOAN", name: "Loan Repayments & Shareholder Accounts (Balance Sheet)", sec: "BS", group: "Balance Sheet", vatable: false, keywords: "loan repayment, shareholder loan, director loan, capital repayment" },
  { code: "EXCLUDE", name: "Exclude from P&L (Contra / Transfer / Non-P&L)", sec: "BS", group: "Excluded", vatable: false, keywords: "exclude, contra, inter-account transfer, reversal" },
  { key: "NET_CASH", label: "NON-P&L & EXCLUDED CASHFLOW", type: "CASH", sec: "BS" }
];

const ACCOUNT_MAP = {};
COA.forEach(row => {
  if (row.code) {
    ACCOUNT_MAP[row.code] = row;
  }
});

const LEGACY_CODE_MAP = {
  "7485": "7490"
};

function migrateLegacyCode(code) {
  const c = String(code || "").trim();
  if (!c) return "7480";
  if (LEGACY_CODE_MAP[c]) return LEGACY_CODE_MAP[c];
  return ACCOUNT_MAP[c] ? c : "7480";
}

function normKey(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Built-in South African Spur Vendor Rules (checked after user customRules)
const BUILTIN_VENDOR_RULES = [
  { test: /spurfound|spur\s*foundation|full\s*tummy|ftf/i, code: "7490", note: "Auto-mapped: Spur Foundation / Full Tummy Fund (Non-Vatable)" },
  { test: /easishoppe|lp\s*gas|afrox|easigas/i, code: "7220", note: "Auto-mapped: LP Gas & Kitchen Fuel" },
  { test: /alligator\s*uniform/i, code: "6230", note: "Auto-mapped: Staff Uniforms & Kitchen PPE" },
  { test: /uber|bolt|staff\s*transport|shuttle/i, code: "6220", note: "Auto-mapped: Staff Transport & Late-Shift Shuttles" },
  { test: /\blms\b|spur\s*academy|training/i, code: "6240", note: "Auto-mapped: Staff Training & LMS" },
  { test: /spur\s*royalt|franchise\s*royalt/i, code: "7010", note: "Auto-mapped: Spur Franchise Royalties" },
  { test: /national\s*marketing|spur\s*advertising/i, code: "7020", note: "Auto-mapped: Spur National Marketing Fund" },
  { test: /bidfood|sirloin|karan\s*beef|mccain|tiger\s*brands|crown\s*national/i, code: "5010", note: "Auto-mapped: Food COGS Supplier" },
  { test: /coca[\s-]*cola|\babi\b|\bsab\b|distell|heineken|kwv/i, code: "5020", note: "Auto-mapped: Beverage & Liquor COGS Supplier" },
  { test: /fruit\s*&?\s*veg|fresh\s*produce|market\s*produce/i, code: "5030", note: "Auto-mapped: Fresh Produce COGS" },
  { test: /clover|parmalat|lancewood|ciro|coffee\s*beans|bakery/i, code: "5040", note: "Auto-mapped: Dairy, Bakery & Coffee Beans" },
  { test: /detpak|huhtamaki|packaging/i, code: "5050", note: "Auto-mapped: Takeaway Packaging" },
  { test: /rentokil|flick|pest\s*control|grease\s*trap/i, code: "7320", note: "Auto-mapped: Pest Control & Grease Trap" },
  { test: /steiner|initial\s*hygiene|cleaning|chemical/i, code: "7310", note: "Auto-mapped: Cleaning & Hygiene" },
  { test: /fidelity|adt|g4s|security|armed\s*response/i, code: "7330", note: "Auto-mapped: Security & Armed Response" },
  { test: /samro|sampra|dstv|multichoice/i, code: "7440", note: "Auto-mapped: Music & TV Licences" },
  { test: /pilot\s*software|pilot\s*pos/i, code: "7420", note: "Auto-mapped: POS Software & IT" },
  { test: /santam|hollard|outsurance|bryte|insurance/i, code: "8110", note: "Auto-mapped: Commercial Insurance" },
  { test: /sars\s*vat|vat\s*201|vat\s*payment/i, code: "BS-VAT", note: "Auto-mapped: SARS VAT Control (Balance Sheet)" },
  { test: /loan\s*repayment|shareholder\s*loan|director\s*loan/i, code: "BS-LOAN", note: "Auto-mapped: Loan Repayment (Balance Sheet)" }
];

function classifyVendorDefault(vendor, origSection) {
  const vRaw = String(vendor || "").trim();
  const vNorm = normKey(vRaw);
  const sec = String(origSection || "").trim();

  // 1. Check user-saved custom rules first
  if (typeof customRules === "object" && customRules !== null && vNorm) {
    if (customRules[vNorm] && customRules[vNorm].code) {
      const c = migrateLegacyCode(customRules[vNorm].code);
      return {
        code: c,
        status: customRules[vNorm].confirmed ? "Mapped (Confirmed)" : "Mapped (Custom Rule)",
        note: customRules[vNorm].note || "Matched saved vendor rule"
      };
    }
    for (const [ruleKey, ruleObj] of Object.entries(customRules)) {
      if (ruleKey.length >= 4 && vNorm.includes(ruleKey) && ruleObj && ruleObj.code) {
        const c = migrateLegacyCode(ruleObj.code);
        return {
          code: c,
          status: ruleObj.confirmed ? "Mapped (Confirmed)" : "Mapped (Custom Rule)",
          note: ruleObj.note || `Matched custom rule "${ruleObj.vendor || ruleKey}"`
        };
      }
    }
  }

  // 2. Check built-in Spur vendor patterns
  for (let i = 0; i < BUILTIN_VENDOR_RULES.length; i++) {
    const r = BUILTIN_VENDOR_RULES[i];
    if (r.test.test(vRaw)) {
      const targetAcc = ACCOUNT_MAP[r.code];
      const sameSec =
        (sec === "Income" && targetAcc && targetAcc.sec === "REV") ||
        (sec === "COGS" && targetAcc && targetAcc.sec === "COGS") ||
        (sec === "Labour" && targetAcc && targetAcc.sec === "LABOUR") ||
        (sec === "OPEX" && targetAcc && targetAcc.sec === "OPEX") ||
        (sec === "Debit Orders" && targetAcc && targetAcc.sec === "OCC") ||
        (sec === "NonOPEX" && targetAcc && targetAcc.sec === "BELOW");
      return {
        code: r.code,
        status: sameSec ? "Retained in Category" : "Reclassified Across Sections",
        note: r.note
      };
    }
  }

  // 3. Keyword scan across COA
  for (let i = 0; i < COA.length; i++) {
    const row = COA[i];
    if (!row.code || !row.keywords) continue;
    const kwList = row.keywords.split(",").map(k => k.trim().toLowerCase()).filter(Boolean);
    for (let j = 0; j < kwList.length; j++) {
      if (kwList[j].length >= 4 && vNorm.includes(kwList[j])) {
        return {
          code: row.code,
          status: "Mapped (Keyword Match)",
          note: `Matched keyword "${kwList[j]}" → ${row.code} ${row.name}`
        };
      }
    }
  }

  // 4. Section defaults when unrecognised
  if (sec === "Income") {
    return { code: "4010", status: "Retained in Category", note: "Default Income → 4010 Food & Beverage Sales" };
  }
  if (sec === "COGS") {
    return { code: "5010", status: "Retained in Category", note: "Default COGS → 5010 Food Cost of Sales" };
  }
  if (sec === "Labour") {
    return { code: "6020", status: "Needs Review", note: "Unrecognised Labour vendor — verify BOH vs FOH vs Management" };
  }
  if (sec === "Debit Orders") {
    return { code: "8010", status: "Needs Review", note: "Unrecognised Debit Order — verify Rent vs Insurance vs Equipment Lease" };
  }
  if (sec === "NonOPEX") {
    return { code: "8510", status: "Needs Review", note: "Unrecognised Non-OPEX item — verify Finance Cost vs Balance Sheet" };
  }

  return {
    code: "7480",
    status: "Needs Review",
    note: "Unmapped vendor — confirm suggested GL account or reassign"
  };
}

// Built-in Sample Management Report CSV (used on fresh boot & Load Sample CSV)
const SAMPLE_CSV_DATA = [
  "Income,,COGS,,OPEX,,NonOPEX,,Labour,,Debit Orders,",
  "Food & Beverage POS Sales,1485200.00,Bidfood Cape Town,342150.00,Spur Franchise Royalties,81686.00,SARS VAT201 Payment,64200.00,Management Salaries,54000.00,Base Store Rental,103964.00",
  "Mr D / Uber Eats Payouts,118450.00,Coca-Cola Peninsula,68420.00,Spur National Marketing,65348.80,Shareholder Loan Repayment,25000.00,Kitchen / BOH Wages,198450.00,Santam Commercial Insurance,6450.00",
  "Sundry Rebates Received,12500.00,Fresh Produce Market,41280.00,EasiShoppe LP Gas,23840.00,Overdraft Interest Paid,1850.00,FOH & Waitron Wages,42100.00,Pilot POS Hardware Lease,4890.00",
  ",,Clover & Ciro Coffee,52190.00,Eskom / Prepaid Electricity,78920.00,,PAYE / UIF EMP201,18420.00,,",
  ",,Detpak Takeaway Packaging,19450.00,Steiner Hygiene & Chemicals,8420.00,,Alligator Uniforms,3850.00,,",
  ",,,,Rentokil Pest Control,3150.00,,Staff Late-Shift Uber,4920.00,,",
  ",,,,Spurfound Donations FTF,485.00,,,,",
  "Total,1616150.00,Total,523490.00,Total,261849.80,Total,91050.00,Total,321740.00,Total,115304.00"
].join("\n");
