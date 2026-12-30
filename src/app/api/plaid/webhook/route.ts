/**
 * POST /api/plaid/webhook
 * Receives Plaid webhooks. Verifies the JWT signature using Plaid's
 * verification key endpoint, then triggers a sync when new transactions
 * are available (SYNC_UPDATES_AVAILABLE).
 *
 * Register this URL in your Plaid dashboard:
 *   https://dashboard.plaid.com/developers/api → Webhook URL
 *   Value: https://<your-domain>/api/plaid/webhook
 */

import { NextRequest, NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid/client";
import { db } from "@/lib/db";
import { syncCompany } from "@/lib/plaid/syncCompany";
// Cache verification keys by kid — Plaid keys are long-lived
const keyCache = new Map<string, { key: CryptoKey; expiredAt: number | null }>();

async function verifyPlaidWebhook(jwt: string, rawBody: string): Promise<boolean> {
  const parts = jwt.split(".");
  if (parts.length !== 3) return false;

  // Decode header to get the key ID
  let header: { kid?: string };
  try {
    header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  } catch {
    return false;
  }
  if (!header.kid) return false;

  // Get (or fetch) the verification key
  let cached = keyCache.get(header.kid);
  if (!cached) {
    try {
      const res = await plaidClient.webhook.getVerificationKey({ key_id: header.kid });
      const jwk = res.key;

      const cryptoKey = await crypto.subtle.importKey(
        "jwk",
        { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, key_ops: ["verify"] },
        { name: "ECDSA", namedCurve: "P-256" },
        false,
        ["verify"]
      );
      cached = { key: cryptoKey, expiredAt: jwk.expired_at };
      keyCache.set(header.kid, cached);
    } catch {
      return false;
    }
  }

  // Reject expired keys
  if (cached.expiredAt !== null && cached.expiredAt < Math.floor(Date.now() / 1000)) {
    keyCache.delete(header.kid);
    return false;
  }

  // Verify the JWT signature (ES256 / ECDSA P-256)
  const signingInput = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const signature = Buffer.from(parts[2], "base64url");
  const valid = await crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    cached.key,
    signature,
    signingInput
  );
  if (!valid) return false;

  // Verify the body hash embedded in the JWT payload
  let payload: { request_body_sha256?: string };
  try {
    payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    return false;
  }

  const bodyHashBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawBody));
  const bodyHash = Buffer.from(bodyHashBuf).toString("hex");

  return payload.request_body_sha256 === bodyHash;
}

export async function POST(req: NextRequest) {
  // Read raw body first — needed for signature verification
  const rawBody = await req.text();

  const jwtHeader = req.headers.get("Plaid-Verification");
  if (!jwtHeader) {
    return NextResponse.json({ error: "Missing Plaid-Verification header" }, { status: 400 });
  }

  const valid = await verifyPlaidWebhook(jwtHeader, rawBody);
  if (!valid) {
    console.warn("[plaid-webhook] Invalid signature");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let body: { webhook_type?: string; webhook_code?: string; item_id?: string };
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { webhook_type, webhook_code, item_id } = body;

  // New transactions are ready — trigger sync for the affected item's company
  if (webhook_type === "TRANSACTIONS" && webhook_code === "SYNC_UPDATES_AVAILABLE" && item_id) {
    const item = await db.plaidItem.findUnique({ where: { plaidItemId: item_id } });
    if (item) {
      // Fire and forget — Plaid expects a fast 200, sync runs in background
      syncCompany(item.companyId).catch((err) =>
        console.error("[plaid-webhook] syncCompany failed:", err)
      );
    }
  }

  // Always acknowledge immediately
  return NextResponse.json({ received: true });
}
