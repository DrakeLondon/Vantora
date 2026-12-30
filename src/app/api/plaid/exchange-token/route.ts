/**
 * POST /api/plaid/exchange-token
 * Called by PlaidLinkButton after a successful Link flow.
 * Exchanges the public token for an access token, saves accounts,
 * then kicks off the initial transaction sync.
 */

import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid/client";
import { db } from "@/lib/db";
import { getOrCreateCompany } from "@/lib/data/company";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { public_token, institution_name, institution_id } = await req.json();

    // Exchange public token for access token
    let exchangeRes;
    try {
      exchangeRes = await plaidClient.item.exchangePublicToken({ public_token });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Plaid exchange failed";
      console.error("[exchange-token] Plaid exchange failed:", msg);
      return NextResponse.json({ error: `Plaid: ${msg}` }, { status: 502 });
    }
    const { access_token, item_id } = exchangeRes;

    // Ensure company row exists
    const company = await getOrCreateCompany(userId);

    // Save PlaidItem
    const plaidItem = await db.plaidItem.upsert({
      where: { plaidItemId: item_id },
      update: { accessToken: access_token, institutionName: institution_name ?? null },
      create: {
        companyId: company.id,
        plaidItemId: item_id,
        accessToken: access_token,
        institutionId: institution_id ?? null,
        institutionName: institution_name ?? null,
      },
    });

    // Fetch and save accounts
    const accountsRes = await plaidClient.accounts.get({ access_token });
    for (const acct of accountsRes.accounts) {
      await db.account.upsert({
        where: { plaidAccountId: acct.account_id },
        update: { balance: acct.balances.current ?? 0, name: acct.name },
        create: {
          companyId: company.id,
          plaidItemId: plaidItem.id,
          plaidAccountId: acct.account_id,
          name: acct.name,
          officialName: acct.official_name ?? null,
          type: acct.type,
          subtype: acct.subtype ?? null,
          balance: acct.balances.current ?? 0,
          mask: acct.mask ?? null,
          institutionName: institution_name ?? null,
        },
      });
    }

    // Trigger initial sync (fire and forget)
    try {
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/api/plaid/sync`, {
        method: "POST",
        headers: { Cookie: req.headers.get("cookie") ?? "" },
      });
    } catch {
      // Sync will be retried next time the user loads the dashboard
    }

    return NextResponse.json({ success: true, institution: institution_name });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[exchange-token] Unhandled error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
