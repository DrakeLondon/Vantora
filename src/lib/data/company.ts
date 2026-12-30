/**
 * Main data layer.
 * Returns real company financials for authenticated users who have connected Plaid,
 * or demo data (Apex Mechanical) for everyone else.
 *
 * Usage in server components:
 *   const data = await getCompanyData(userId)
 *
 * Client components use the /api/finance/real-data endpoint via useCompanyData() hook.
 */

import { db } from "@/lib/db";
import { buildFinancials, type CompanyFinancials } from "@/lib/finance/aggregate";
import apexData from "@/lib/demo/apex-mechanical-data.json";

// Shape the apex demo data to match CompanyFinancials
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getDemoData(): CompanyFinancials {
  return {
    source: "demo",
    companyName: "Apex Mechanical",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    monthly: (apexData as any).monthly,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fullYear: (apexData as any).fullYear,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    quarters: (apexData as any).quarters,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    revenuePerJob: (apexData as any).revenuePerJob,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    byService: (apexData as any).byService,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    bySegment: (apexData as any).bySegment,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    topCustomers: (apexData as any).topCustomers,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    software: (apexData as any).software,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    insurance: (apexData as any).insurance,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    marketing: (apexData as any).marketing,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    momGrowth: (apexData as any).momGrowth,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    laborPct: (apexData as any).laborPct,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    materialPct: (apexData as any).materialPct,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vehiclePct: (apexData as any).vehiclePct,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    afterHours: (apexData as any).afterHours,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    bestMonth: (apexData as any).bestMonth,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    worstMonth: (apexData as any).worstMonth,
    hasQuickBooks: true, // demo has all data
  };
}

export async function getCompanyData(userId: string | null): Promise<CompanyFinancials> {
  if (!userId) return getDemoData();

  const company = await db.company.findUnique({
    where: { clerkUserId: userId },
    include: { summaries: true },
  });

  if (!company) return getDemoData();
  if (company.summaries.length < 2) return getDemoData();

  const hasQuickBooks = false; // QuickBooks integration — Phase 2

  return buildFinancials(company.summaries, company.name, hasQuickBooks);
}

export async function getOrCreateCompany(userId: string, name?: string) {
  return db.company.upsert({
    where: { clerkUserId: userId },
    update: name ? { name } : {},
    create: {
      clerkUserId: userId,
      name: name ?? "My Company",
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14-day trial
    },
  });
}
