/**
 * POST /api/ai/chat
 * AI CFO chat endpoint for authenticated users with real data.
 * Builds a financial context from the company's MonthlySummaries and
 * recent transactions, then calls Claude.
 */

import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { anthropic } from "@/lib/ai/client";
import { db } from "@/lib/db";
import { getCompanyData } from "@/lib/data/company";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { messages } = await req.json();

  // Load company financials (real or demo fallback)
  const data = await getCompanyData(userId);

  // Build accounts context from DB
  const company = await db.company.findUnique({
    where: { clerkUserId: userId },
    include: {
      accounts: { where: { isActive: true } },
      plaidItems: { select: { institutionName: true, lastSyncedAt: true } },
    },
  });

  const totalBalance = (company?.accounts ?? []).reduce((s: number, a: { balance: number }) => s + a.balance, 0);
  const banks = (company?.plaidItems ?? []).map((p: { institutionName: string | null }) => p.institutionName ?? "Bank").join(", ");

  // Build a compact financial context string
  const { monthly, fullYear, source, companyName } = data;
  const lastMonth = monthly[monthly.length - 1];
  const prevMonth = monthly[monthly.length - 2];

  const momRevChg = prevMonth && prevMonth.revenue > 0
    ? (((lastMonth.revenue - prevMonth.revenue) / prevMonth.revenue) * 100).toFixed(1)
    : "N/A";

  const contextBlock = `
## Company
${companyName} ${source === "demo" ? "(fictional demo data)" : ""}
${banks ? `Connected banks: ${banks}` : ""}
${company ? `Plan: ${company.plan}` : ""}

## Cash Position
Total bank balance: $${Math.round(totalBalance).toLocaleString()}
${(company?.accounts ?? []).map((a: { name: string; type: string; balance: number }) => `- ${a.name} (${a.type}): $${Math.round(a.balance).toLocaleString()}`).join("\n")}

## Full-Year Performance (last 12 months)
Revenue: $${fullYear.revenue.toLocaleString()}
Gross profit: $${fullYear.grossProfit.toLocaleString()}
Gross margin: ${fullYear.grossMarginPct}%
Labor cost: $${fullYear.laborCost.toLocaleString()} (${data.laborPct}% of revenue)
Materials cost: $${fullYear.materialCost.toLocaleString()} (${data.materialPct}% of revenue)
Vehicle cost: $${fullYear.vehicleCost.toLocaleString()} (${data.vehiclePct}% of revenue)

## Most Recent Month (${lastMonth?.shortLabel ?? "N/A"})
Revenue: $${Math.round(lastMonth?.revenue ?? 0).toLocaleString()}
Gross profit: $${Math.round(lastMonth?.grossProfit ?? 0).toLocaleString()}
Gross margin: ${(lastMonth?.grossMarginPct ?? 0).toFixed(1)}%
MoM revenue change: ${momRevChg}%

## Monthly Trend (last 12 months)
${monthly.map((m) => `${m.shortLabel}: revenue $${Math.round(m.revenue).toLocaleString()}, GM ${m.grossMarginPct.toFixed(1)}%, labor $${Math.round(m.labor).toLocaleString()}, materials $${Math.round(m.materials).toLocaleString()}`).join("\n")}

${source === "demo" ? "NOTE: This is fictional demo data for Apex Mechanical (HVAC & plumbing)." : ""}
${source === "real" && !data.hasQuickBooks ? "NOTE: Service line data not yet available — connect QuickBooks for full breakdown." : ""}
`.trim();

  const systemPrompt = `You are Vantora, an AI CFO assistant for a small business.

RULES:
- Only use the financial data provided below.
- Reference exact numbers from the data. Never invent figures.
- Be direct, concise, and financially precise.
- Proactively surface insights, risks, and opportunities.
- Format responses clearly when listing multiple items.
- If asked for something not in the data, say so — do not guess.

${contextBlock}`;

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: systemPrompt,
      messages,
    });

    const content = response.content[0].type === "text" ? response.content[0].text : "";
    return NextResponse.json({ content });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[chat] Anthropic error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
