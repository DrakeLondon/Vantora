/**
 * Builds financial summaries from stored MonthlySummary rows.
 * Returns data in the same shape as apex-mechanical-data.json so
 * dashboard pages work with either source unchanged.
 */

type MonthlySummaryRow = {
  year: number;
  month: number;
  revenue: number;
  labor: number;
  materials: number;
  vehicle: number;
  software: number;
  insurance: number;
  otherCosts: number;
};

export type MonthlyDataPoint = {
  month: string;
  shortLabel: string;
  revenue: number;
  cost: number;
  grossProfit: number;
  grossMarginPct: number;
  labor: number;
  materials: number;
  vehicle: number;
  jobs: number;
};

export type CompanyFinancials = {
  source: "real" | "demo";
  companyName: string;
  monthly: MonthlyDataPoint[];
  fullYear: {
    revenue: number;
    totalCost: number;
    grossProfit: number;
    grossMarginPct: number;
    laborCost: number;
    materialCost: number;
    vehicleCost: number;
    totalJobs: number;
    afterHoursJobs: number;
  };
  quarters: Array<{
    label: string;
    revenue: number;
    grossProfit: number;
    grossMarginPct: number;
    jobs: number;
  }>;
  revenuePerJob: number;
  // fields not available from Plaid alone — empty until QuickBooks connected
  byService: never[];
  bySegment: never[];
  topCustomers: never[];
  software: { totalMonthly: number; reviewSavingsIfCancelled: number; items: never[] };
  insurance: { totalMonthly: number; items: never[] };
  marketing: never[];
  momGrowth: Array<{ month: string; revenue: number; growthPct: number | null }>;
  laborPct: number;
  materialPct: number;
  vehiclePct: number;
  afterHours: { avgTicket: number; revenue: number };
  bestMonth: { month: string; revenue: number };
  worstMonth: { month: string; revenue: number };
  hasQuickBooks: boolean;
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const SHORT_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function buildFinancials(
  rows: MonthlySummaryRow[],
  companyName: string,
  hasQuickBooks: boolean
): CompanyFinancials {
  // Sort chronologically
  const sorted = [...rows].sort((a, b) =>
    a.year !== b.year ? a.year - b.year : a.month - b.month
  );

  // Take the most recent 12 months
  const recent = sorted.slice(-12);

  const monthly: MonthlyDataPoint[] = recent.map((r) => {
    const cost = r.labor + r.materials + r.vehicle + r.otherCosts;
    const grossProfit = r.revenue - cost;
    const grossMarginPct = r.revenue > 0 ? (grossProfit / r.revenue) * 100 : 0;
    const yearSuffix = String(r.year).slice(2);
    return {
      month: `${MONTH_NAMES[r.month - 1]} ${r.year}`,
      shortLabel: `${SHORT_LABELS[r.month - 1]} '${yearSuffix}`,
      revenue: r.revenue,
      cost,
      grossProfit,
      grossMarginPct: Math.round(grossMarginPct * 100) / 100,
      labor: r.labor,
      materials: r.materials,
      vehicle: r.vehicle,
      jobs: 0, // not derivable from Plaid alone
    };
  });

  const totals = monthly.reduce(
    (acc, m) => ({
      revenue: acc.revenue + m.revenue,
      cost: acc.cost + m.cost,
      grossProfit: acc.grossProfit + m.grossProfit,
      labor: acc.labor + m.labor,
      materials: acc.materials + m.materials,
      vehicle: acc.vehicle + m.vehicle,
    }),
    { revenue: 0, cost: 0, grossProfit: 0, labor: 0, materials: 0, vehicle: 0 }
  );

  const fullYearGM = totals.revenue > 0
    ? Math.round((totals.grossProfit / totals.revenue) * 10000) / 100
    : 0;

  // Quarters (groups of 3 months from the recent 12)
  const quarters = [0, 3, 6, 9].map((start) => {
    const qMonths = monthly.slice(start, start + 3);
    const qRev = qMonths.reduce((s, m) => s + m.revenue, 0);
    const qGP  = qMonths.reduce((s, m) => s + m.grossProfit, 0);
    const qGM  = qRev > 0 ? (qGP / qRev) * 100 : 0;
    const label = `Q${Math.floor(start / 3) + 1}`;
    return {
      label,
      revenue: Math.round(qRev),
      grossProfit: Math.round(qGP),
      grossMarginPct: Math.round(qGM * 10) / 10,
      jobs: 0,
    };
  });

  // Month-over-month growth
  const momGrowth = monthly.map((m, i) => ({
    month: m.shortLabel,
    revenue: m.revenue,
    growthPct:
      i === 0 || monthly[i - 1].revenue === 0
        ? null
        : Math.round(((m.revenue - monthly[i - 1].revenue) / monthly[i - 1].revenue) * 1000) / 10,
  }));

  const best  = monthly.reduce((a, b) => (b.revenue > a.revenue ? b : a), monthly[0]);
  const worst = monthly.reduce((a, b) => (b.revenue < a.revenue ? b : a), monthly[0]);

  return {
    source: "real",
    companyName,
    monthly,
    fullYear: {
      revenue: Math.round(totals.revenue),
      totalCost: Math.round(totals.cost),
      grossProfit: Math.round(totals.grossProfit),
      grossMarginPct: fullYearGM,
      laborCost: Math.round(totals.labor),
      materialCost: Math.round(totals.materials),
      vehicleCost: Math.round(totals.vehicle),
      totalJobs: 0,
      afterHoursJobs: 0,
    },
    quarters,
    revenuePerJob: 0,
    byService: [],
    bySegment: [],
    topCustomers: [],
    software: { totalMonthly: 0, reviewSavingsIfCancelled: 0, items: [] },
    insurance: { totalMonthly: 0, items: [] },
    marketing: [],
    momGrowth,
    laborPct: totals.revenue > 0 ? Math.round((totals.labor / totals.revenue) * 1000) / 10 : 0,
    materialPct: totals.revenue > 0 ? Math.round((totals.materials / totals.revenue) * 1000) / 10 : 0,
    vehiclePct: totals.revenue > 0 ? Math.round((totals.vehicle / totals.revenue) * 1000) / 10 : 0,
    afterHours: { avgTicket: 0, revenue: 0 },
    bestMonth: { month: best?.month ?? "", revenue: Math.round(best?.revenue ?? 0) },
    worstMonth: { month: worst?.month ?? "", revenue: Math.round(worst?.revenue ?? 0) },
    hasQuickBooks,
  };
}
