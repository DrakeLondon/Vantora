import { NextRequest, NextResponse } from "next/server";
import { anthropic } from "@/lib/ai/client";
import apexData from "@/lib/demo/apex-mechanical-data.json";

const d = apexData;

// Build a complete, grounded context string from the pre-computed JSON.
// Every number here is deterministic — the AI cannot hallucinate what isn't here.
const APEX_CONTEXT = `
## Company
Apex Mechanical — HVAC & Plumbing contractor (fictional demo data, Dec 2025–Nov 2026)

## Full-Year Performance
- Revenue: $${d.fullYear.revenue.toLocaleString()}
- Total jobs: ${d.fullYear.totalJobs.toLocaleString()}
- Revenue per job: $${d.revenuePerJob}
- Gross profit: $${d.fullYear.grossProfit.toLocaleString()}
- Gross margin: ${d.fullYear.grossMarginPct}%
- Labor cost: $${d.fullYear.laborCost.toLocaleString()} (${d.laborPct}% of revenue)
- Material cost: $${d.fullYear.materialCost.toLocaleString()} (${d.materialPct}% of revenue)
- Vehicle cost: $${d.fullYear.vehicleCost.toLocaleString()} (${d.vehiclePct}% of revenue)
- Total cost: $${d.fullYear.totalCost.toLocaleString()}
- After-hours emergency jobs: ${d.fullYear.afterHoursJobs} (avg ticket $${d.afterHours.avgTicket}, total revenue $${d.afterHours.revenue.toLocaleString()})
- Best month: ${d.bestMonth.month} ($${d.bestMonth.revenue.toLocaleString()})
- Worst month: ${d.worstMonth.month} ($${d.worstMonth.revenue.toLocaleString()})

## Monthly Breakdown
${d.monthly.map(m =>
  `${m.month}: revenue $${m.revenue.toLocaleString()}, jobs ${m.jobs}, GM ${m.grossMarginPct}%, labor $${m.labor.toLocaleString()}, materials $${m.materials.toLocaleString()}, vehicle $${m.vehicle.toLocaleString()}, gross profit $${m.grossProfit.toLocaleString()}`
).join("\n")}

## Month-over-Month Revenue Growth
${d.momGrowth.map(m =>
  `${m.month}: $${m.revenue.toLocaleString()}${m.growthPct !== null ? ` (${m.growthPct > 0 ? "+" : ""}${m.growthPct}% MoM)` : " (baseline)"}`
).join("\n")}

## Quarterly Performance
${d.quarters.map(q =>
  `${q.label}: revenue $${q.revenue.toLocaleString()}, gross profit $${q.grossProfit.toLocaleString()}, GM ${q.grossMarginPct}%, jobs ${q.jobs}`
).join("\n")}

## Revenue by Service Line
${d.byService.map(s =>
  `${s.name}: revenue $${s.revenue.toLocaleString()} (${s.revSharePct}% of total), ${s.jobs} jobs, avg ticket $${s.avgTicket}, GM ${s.grossMarginPct}%, labor $${s.laborCost.toLocaleString()}, materials $${s.materialCost.toLocaleString()}`
).join("\n")}

## Revenue by Customer Segment
${d.bySegment.map(s =>
  `${s.name}: revenue $${s.revenue.toLocaleString()} (${s.revSharePct}% of total), ${s.jobs} jobs, avg ticket $${s.avgTicket}, GM ${s.grossMarginPct}%`
).join("\n")}

## Top 20 Customers by Revenue
${d.topCustomers.map((c, i) =>
  `${i + 1}. ${c.name}: $${c.revenue.toLocaleString()} (${c.jobs} jobs, avg $${Math.round(c.revenue / c.jobs).toLocaleString()}/job)`
).join("\n")}

## Software Subscriptions
Total monthly spend: $${d.software.totalMonthly.toLocaleString()} ($${(d.software.totalMonthly * 12).toLocaleString()}/yr)
Potential annual savings if "review" tools cancelled: $${d.software.reviewSavingsIfCancelled.toLocaleString()}

Core tools:
${d.software.items.filter(x => x.status === "core").map(x =>
  `- ${x.name} (${x.category}): $${x.monthlyPrice}/mo, ${Math.round(x.usage * 100)}% utilization`
).join("\n")}

Seasonal tools:
${d.software.items.filter(x => x.status === "seasonal").map(x =>
  `- ${x.name} (${x.category}): $${x.monthlyPrice}/mo, ${Math.round(x.usage * 100)}% utilization`
).join("\n")}

Under review (low ROI):
${d.software.items.filter(x => x.status === "review").map(x =>
  `- ${x.name} (${x.category}): $${x.monthlyPrice}/mo, ${Math.round(x.usage * 100)}% utilization — ${x.note ?? ""}`
).join("\n")}

## Insurance
Total monthly: $${d.insurance.totalMonthly.toLocaleString()} ($${(d.insurance.totalMonthly * 12).toLocaleString()}/yr)
${d.insurance.items.map(i => `- ${i.name}: $${i.monthlyAvg.toLocaleString()}/mo`).join("\n")}

## Marketing Spend (annual estimates)
${d.marketing.map(m => `- ${m.name}: $${m.annualEst.toLocaleString()}`).join("\n")}
Total marketing: $${d.marketing.reduce((s, m) => s + m.annualEst, 0).toLocaleString()}/yr
`.trim();

const SYSTEM_PROMPT = `You are Vantora, an AI CFO assistant. You are analyzing the financials of Apex Mechanical, a fictional HVAC and plumbing contractor used as a product demo.

RULES:
- Only use the data provided below. Never invent or estimate numbers not shown.
- When you cite a figure, use the exact number from the data.
- If asked for something not in the data, say so clearly — do not guess.
- Be direct, concise, and financially precise.
- Use plain language alongside financial terms.
- Proactively surface insights, risks, or opportunities when relevant.
- Format responses with clear structure when listing multiple items.

${APEX_CONTEXT}`;

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages,
    });

    const content =
      response.content[0].type === "text" ? response.content[0].text : "";

    return NextResponse.json({ content });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[demo-chat] Anthropic error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
