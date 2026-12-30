/**
 * Shared sync logic used by both the authenticated /api/plaid/sync route
 * and the Plaid webhook handler. Syncs all PlaidItems for a company and
 * rebuilds monthly summaries.
 */

import { plaidClient } from "@/lib/plaid/client";
import { db } from "@/lib/db";
import { categorize } from "@/lib/finance/categorize";

export async function syncCompany(companyId: string): Promise<number> {
  const company = await db.company.findUnique({
    where: { id: companyId },
    include: { plaidItems: true },
  });

  if (!company || company.plaidItems.length === 0) return 0;

  let totalSynced = 0;

  for (const item of company.plaidItems) {
    try {
      let cursor: string | undefined = undefined;
      let hasMore = true;
      const added: {
        transaction_id: string;
        account_id: string;
        amount: number;
        date: string;
        name: string;
        merchant_name?: string | null;
        category?: string[] | null;
        pending: boolean;
      }[] = [];

      while (hasMore) {
        const res = await plaidClient.transactions.sync({
          access_token: item.accessToken,
          cursor,
        });
        added.push(...res.added);
        cursor = res.next_cursor;
        hasMore = res.has_more;
      }

      for (const tx of added) {
        if (tx.pending) continue;

        const account = await db.account.findUnique({
          where: { plaidAccountId: tx.account_id },
        });

        const category = categorize({
          amount: tx.amount,
          name: tx.name,
          merchantName: tx.merchant_name,
          plaidCategories: tx.category ?? [],
        });

        if (category === "TRANSFER") continue;

        await db.transaction.upsert({
          where: { plaidTxId: tx.transaction_id },
          update: {
            amount: tx.amount,
            name: tx.name,
            merchantName: tx.merchant_name ?? null,
            category,
            pending: false,
          },
          create: {
            companyId: company.id,
            accountId: account?.id ?? null,
            plaidTxId: tx.transaction_id,
            amount: tx.amount,
            date: new Date(tx.date),
            name: tx.name,
            merchantName: tx.merchant_name ?? null,
            category,
            pending: false,
          },
        });
        totalSynced++;
      }

      await db.plaidItem.update({
        where: { id: item.id },
        data: { lastSyncedAt: new Date() },
      });
    } catch (err) {
      console.error(`[syncCompany] Failed for item ${item.id}:`, err);
    }
  }

  await rebuildMonthlySummaries(companyId);
  return totalSynced;
}

async function rebuildMonthlySummaries(companyId: string) {
  const transactions = await db.transaction.findMany({
    where: { companyId },
    orderBy: { date: "asc" },
  });

  const buckets = new Map<string, {
    year: number; month: number;
    revenue: number; labor: number; materials: number;
    vehicle: number; software: number; insurance: number; otherCosts: number;
  }>();

  for (const tx of transactions) {
    const year = tx.date.getFullYear();
    const month = tx.date.getMonth() + 1;
    const key = `${year}-${month}`;

    if (!buckets.has(key)) {
      buckets.set(key, { year, month, revenue: 0, labor: 0, materials: 0, vehicle: 0, software: 0, insurance: 0, otherCosts: 0 });
    }
    const b = buckets.get(key)!;

    if (tx.amount < 0) {
      b.revenue += Math.abs(tx.amount);
    } else {
      switch (tx.category) {
        case "LABOR":     b.labor      += tx.amount; break;
        case "MATERIALS": b.materials  += tx.amount; break;
        case "VEHICLE":   b.vehicle    += tx.amount; break;
        case "SOFTWARE":  b.software   += tx.amount; break;
        case "INSURANCE": b.insurance  += tx.amount; break;
        default:          b.otherCosts += tx.amount; break;
      }
    }
  }

  for (const [, bucket] of buckets) {
    const round = (n: number) => Math.round(n * 100) / 100;
    await db.monthlySummary.upsert({
      where: { companyId_year_month: { companyId, year: bucket.year, month: bucket.month } },
      update: {
        revenue: round(bucket.revenue), labor: round(bucket.labor),
        materials: round(bucket.materials), vehicle: round(bucket.vehicle),
        software: round(bucket.software), insurance: round(bucket.insurance),
        otherCosts: round(bucket.otherCosts),
      },
      create: {
        companyId,
        year: bucket.year, month: bucket.month,
        revenue: round(bucket.revenue), labor: round(bucket.labor),
        materials: round(bucket.materials), vehicle: round(bucket.vehicle),
        software: round(bucket.software), insurance: round(bucket.insurance),
        otherCosts: round(bucket.otherCosts),
      },
    });
  }
}
