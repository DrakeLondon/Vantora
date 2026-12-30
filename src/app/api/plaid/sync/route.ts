/**
 * POST /api/plaid/sync
 * Manual sync trigger for authenticated users. Used by the Integrations page
 * "Sync now" button and the initial sync after connecting a bank.
 */

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { syncCompany } from "@/lib/plaid/syncCompany";

export async function POST() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const company = await db.company.findUnique({ where: { clerkUserId: userId } });
  if (!company) return NextResponse.json({ error: "Company not found" }, { status: 404 });

  try {
    const synced = await syncCompany(company.id);
    return NextResponse.json({ synced });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sync failed";
    console.error("[sync] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
