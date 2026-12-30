import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { startOfMonth, endOfMonth, subMonths } from "date-fns";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const company = await db.company.findUnique({ where: { clerkUserId: userId } });
  if (!company) return NextResponse.json({ error: "Company not found" }, { status: 404 });

  const now = new Date();
  const thisMonthStart = startOfMonth(now);
  const thisMonthEnd = endOfMonth(now);
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  const [accounts, thisMonth, lastMonth] = await Promise.all([
    db.account.findMany({ where: { companyId: company.id } }),
    db.transaction.findMany({
      where: { companyId: company.id, date: { gte: thisMonthStart, lte: thisMonthEnd } },
    }),
    db.transaction.findMany({
      where: { companyId: company.id, date: { gte: lastMonthStart, lte: lastMonthEnd } },
    }),
  ]);

  const cashBalance = accounts.reduce((s: number, a: { balance: number }) => s + a.balance, 0);
  // Plaid convention: negative amount = money in (revenue), positive = money out (expense)
  const thisRevenue = thisMonth.filter((t: { amount: number }) => t.amount < 0).reduce((s: number, t: { amount: number }) => s + Math.abs(t.amount), 0);
  const thisExpenses = thisMonth.filter((t: { amount: number }) => t.amount > 0).reduce((s: number, t: { amount: number }) => s + t.amount, 0);
  const lastRevenue = lastMonth.filter((t: { amount: number }) => t.amount < 0).reduce((s: number, t: { amount: number }) => s + Math.abs(t.amount), 0);
  const momRevenue = lastRevenue > 0 ? ((thisRevenue - lastRevenue) / lastRevenue) * 100 : 0;
  const burnRate = thisExpenses;
  const runway = burnRate > 0 ? cashBalance / burnRate : 999;

  return NextResponse.json({
    totalRevenue: thisRevenue,
    totalExpenses: thisExpenses,
    netIncome: thisRevenue - thisExpenses,
    cashBalance,
    monthOverMonthRevenue: momRevenue,
    burnRate,
    runway,
  });
}
