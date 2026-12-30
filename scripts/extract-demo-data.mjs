// Runs the Apex Mechanical demo dataset generator and writes computed data to JSON
import { readFileSync, writeFileSync } from 'fs';

const html = readFileSync(new URL('../demo-reference/index.html', import.meta.url), 'utf8');

// Extract only the first IIFE — the data-generation block
// It starts at 'use strict' and ends at the first });  or })();
const scriptStart = html.indexOf("'use strict';");
// Find the first closing })(); after the data section starts
const iifEnd = html.indexOf('\n})();', scriptStart);
const rawScript = html.slice(scriptStart, iifEnd);

// Clean: strip 'use strict', G/V declarations, and the outer IIFE closing })()
const cleanedScript = rawScript
  .replace(/'use strict';\s*\n/, '')
  .replace(/const G = [^\n]+\n/, '')
  .replace(/const V = G\.V = [^\n]+\n/, '')
  .replace(/\}\)\(\s*\)\s*;?\s*$/, '');

// Use Function constructor to run in its own scope
const __capture__ = { V: {} };
const fn = new Function('G', 'V', cleanedScript);
fn(__capture__, __capture__.V);
const V = __capture__.V;

// ── Pre-compute every metric the AI might need ──────────────────────────────

const SERVICES = V.SERVICES;
const SEGMENTS = V.SEGMENTS;
const MONTHS   = V.MONTHS;
const JOBS     = V.JOBS;
const roll     = V.roll;

// Helper: round to 2dp
const r2 = n => Math.round(n * 100) / 100;
const pct = n => r2(n * 100);

// 1. Full-year totals
const fy = roll({});
const fullYear = {
  revenue:      fy.rev,
  laborCost:    fy.lab,
  materialCost: fy.mat,
  vehicleCost:  fy.veh,
  totalCost:    fy.cost,
  grossProfit:  fy.gp,
  grossMarginPct: pct(fy.gm),
  totalJobs:    fy.jobs,
  afterHoursJobs: fy.ah,
};

// 2. Monthly revenue/cost breakdown
const monthly = MONTHS.map((mo, i) => {
  const m = roll({ from: i, to: i });
  return {
    month: mo.long,
    shortLabel: mo.label,
    revenue:   m.rev,
    labor:     m.lab,
    materials: m.mat,
    vehicle:   m.veh,
    cost:      m.cost,
    grossProfit: m.gp,
    grossMarginPct: pct(m.gm),
    jobs:      m.jobs,
  };
});

// 3. By-service totals (full year)
const byService = SERVICES.map((sv, a) => {
  const s = roll({ s: a });
  return {
    id: sv.id,
    name: sv.name,
    revenue:        s.rev,
    laborCost:      s.lab,
    materialCost:   s.mat,
    vehicleCost:    s.veh,
    totalCost:      s.cost,
    grossProfit:    s.gp,
    grossMarginPct: pct(s.gm),
    jobs:           s.jobs,
    revSharePct:    pct(s.rev / fy.rev),
    avgTicket:      s.jobs ? Math.round(s.rev / s.jobs) : 0,
  };
});

// 4. By-segment totals (full year)
const bySegment = SEGMENTS.map((sg, b) => {
  const s = roll({ g: b });
  return {
    id: sg.id,
    name: sg.name,
    revenue:        s.rev,
    totalCost:      s.cost,
    grossProfit:    s.gp,
    grossMarginPct: pct(s.gm),
    jobs:           s.jobs,
    revSharePct:    pct(s.rev / fy.rev),
    avgTicket:      s.jobs ? Math.round(s.rev / s.jobs) : 0,
  };
});

// 5. Month-over-month revenue growth
const momGrowth = monthly.map((m, i) => ({
  month: m.shortLabel,
  revenue: m.revenue,
  growthPct: i === 0 ? null : r2((m.revenue - monthly[i - 1].revenue) / monthly[i - 1].revenue * 100),
}));

// 6. Top customers (by revenue, all jobs)
const custMap = {};
JOBS.forEach(j => {
  if (!custMap[j.cust]) custMap[j.cust] = { name: j.cust, revenue: 0, jobs: 0 };
  custMap[j.cust].revenue += j.rev;
  custMap[j.cust].jobs += 1;
});
const topCustomers = Object.values(custMap)
  .sort((a, b) => b.revenue - a.revenue)
  .slice(0, 20)
  .map(c => ({ ...c, revenue: Math.round(c.revenue) }));

// 7. Software subscriptions (from HTML - static)
const software = [
  { name: 'FieldPro Dispatch',      category: 'Field service management',  monthlyPrice: 689,  status: 'core',     usage: 0.94 },
  { name: 'TruckTrack GPS',         category: 'Fleet tracking',             monthlyPrice: 312,  status: 'core',     usage: 0.91 },
  { name: 'PricingBook Pro',        category: 'Flat-rate pricing',          monthlyPrice: 279,  status: 'core',     usage: 0.88 },
  { name: 'Google Workspace',       category: 'Email & files (18 users)',   monthlyPrice: 216,  status: 'core',     usage: 0.97 },
  { name: 'PayrollOne',             category: 'Payroll',                    monthlyPrice: 164,  status: 'core',     usage: 1.00 },
  { name: 'QuickLedger Accounting', category: 'Bookkeeping',                monthlyPrice: 129,  status: 'core',     usage: 1.00 },
  { name: 'TrainHub LMS',           category: 'Technician training',        monthlyPrice: 119,  status: 'seasonal', usage: 0.40 },
  { name: 'DocuSignery',            category: 'E-signatures',               monthlyPrice:  65,  status: 'core',     usage: 0.80 },
  { name: 'ServiceWave CRM',        category: 'Customer follow-up',         monthlyPrice: 349,  status: 'review',   usage: 0.22, note: '3 of 14 seats active. Overlaps FieldPro CRM module.' },
  { name: 'RouteMapper Pro',        category: 'Route planning',             monthlyPrice: 219,  status: 'review',   usage: 0.31, note: 'Overlaps FieldPro routing and TruckTrack.' },
  { name: 'ReviewRocket',           category: 'Review requests',            monthlyPrice: 199,  status: 'review',   usage: 0.35, note: 'Review volume unchanged since launch.' },
  { name: 'AdSnap Analytics',       category: 'Ad reporting',               monthlyPrice: 149,  status: 'review',   usage: 0.12, note: 'No logins recorded since September.' },
  { name: 'WebChatly',              category: 'Website chat widget',        monthlyPrice:  89,  status: 'review',   usage: 0.18, note: 'Few chats started.' },
  { name: 'ScanDocs Cloud',         category: 'Document storage',           monthlyPrice:  79,  status: 'review',   usage: 0.09, note: 'Duplicate of Google Workspace storage.' },
];
const totalSoftwareMonthly = software.reduce((s, x) => s + x.monthlyPrice, 0);
const reviewSoftwareSavings = software.filter(x => x.status === 'review').reduce((s, x) => s + x.monthlyPrice, 0);

// 8. Insurance (static from HTML)
const insurance = [
  { name: 'General liability',       monthlyAvg: 3317 },
  { name: "Workers' compensation",   monthlyAvg: 3092 },
  { name: 'Commercial auto',         monthlyAvg: 1413 },
  { name: 'Umbrella policy',         monthlyAvg:  350 },
];
const totalInsuranceMonthly = insurance.reduce((s, x) => s + x.monthlyAvg, 0);

// 9. Marketing spend (static from HTML)
const marketing = [
  { name: 'Local Services Ads',         annualEst: 12 * Math.round((6000 + 70*5.5) / 10) * 10 },
  { name: 'LeadBridge lead marketplace',annualEst: 9 * 2400 + 3 * 8100 },
  { name: 'Direct mail',                annualEst: 12 * 2100 },
  { name: 'Website & SEO',              annualEst: 12 * 1600 },
  { name: 'Social & referral rewards',  annualEst: 12 * Math.round((700 + 20*5.5) / 10) * 10 },
];

// 10. Summary KPIs
const revenuePerJob = Math.round(fy.rev / fy.jobs);
const laborPct      = pct(fy.lab / fy.rev);
const materialPct   = pct(fy.mat / fy.rev);
const vehiclePct    = pct(fy.veh / fy.rev);

// Best and worst months
const bestMonth  = monthly.reduce((a, b) => b.revenue > a.revenue ? b : a);
const worstMonth = monthly.reduce((a, b) => b.revenue < a.revenue ? b : a);

// Q1-Q4 (treating Dec as its own "Q0" or grouping Dec+Jan+Feb)
// Demo months: 0=Dec'25, 1=Jan'26, 2=Feb'26, 3=Mar'26 ... 11=Nov'26
// Quarters by calendar 2026: Q1=Jan-Mar (i=1,2,3), Q2=Apr-Jun (i=4,5,6), Q3=Jul-Sep (i=7,8,9), Q4=Oct-Nov (i=10,11)
const quarters = [
  { label: 'Q1 2026 (Jan–Mar)', months: [1,2,3] },
  { label: 'Q2 2026 (Apr–Jun)', months: [4,5,6] },
  { label: 'Q3 2026 (Jul–Sep)', months: [7,8,9] },
  { label: 'Q4 2026 (Oct–Nov)', months: [10,11] },
].map(q => {
  const r = roll({ from: q.months[0], to: q.months[q.months.length - 1] });
  return { label: q.label, revenue: r.rev, cost: r.cost, grossProfit: r.gp, grossMarginPct: pct(r.gm), jobs: r.jobs };
});

// After-hours jobs stats (emergency only)
const ahJobs  = JOBS.filter(j => j.ah);
const ahRev   = ahJobs.reduce((s, j) => s + j.rev, 0);
const ahAvgTicket = ahJobs.length ? Math.round(ahRev / ahJobs.length) : 0;

const output = {
  company: {
    name: 'Apex Mechanical',
    type: 'HVAC & Plumbing',
    location: 'fictional',
    dataNote: 'All figures are fictional demo data generated deterministically.',
  },
  fullYear,
  revenuePerJob,
  laborPct,
  materialPct,
  vehiclePct,
  bestMonth:  { month: bestMonth.month,  revenue: bestMonth.revenue },
  worstMonth: { month: worstMonth.month, revenue: worstMonth.revenue },
  monthly,
  byService,
  bySegment,
  momGrowth,
  quarters,
  topCustomers,
  afterHours: { jobs: ahJobs.length, revenue: Math.round(ahRev), avgTicket: ahAvgTicket },
  software: { items: software, totalMonthly: totalSoftwareMonthly, reviewSavingsIfCancelled: reviewSoftwareSavings * 12 },
  insurance: { items: insurance, totalMonthly: totalInsuranceMonthly },
  marketing,
};

writeFileSync(
  new URL('../src/lib/demo/apex-mechanical-data.json', import.meta.url),
  JSON.stringify(output, null, 2)
);

console.log('Done. Key metrics:');
console.log(`  Full-year revenue:    $${fy.rev.toLocaleString()}`);
console.log(`  Total jobs:           ${fy.jobs.toLocaleString()}`);
console.log(`  Gross margin:         ${pct(fy.gm)}%`);
console.log(`  Best month:           ${bestMonth.month} ($${bestMonth.revenue.toLocaleString()})`);
console.log(`  Worst month:          ${worstMonth.month} ($${worstMonth.revenue.toLocaleString()})`);
