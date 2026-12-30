/**
 * POST /api/stripe/checkout
 * Creates a Stripe Checkout session for the given plan.
 */

import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/client";
import { db } from "@/lib/db";
import { getOrCreateCompany } from "@/lib/data/company";

const PRICE_IDS: Record<string, string> = {
  starter:      process.env.STRIPE_PRICE_STARTER ?? "",
  professional: process.env.STRIPE_PRICE_PROFESSIONAL ?? "",
  enterprise:   process.env.STRIPE_PRICE_ENTERPRISE ?? "",
};

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { plan } = await req.json() as { plan: "starter" | "professional" | "enterprise" };

  const priceId = PRICE_IDS[plan];
  if (!priceId) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });

  const company = await getOrCreateCompany(userId);

  const stripe = getStripe();

  // Get or create Stripe customer
  let customerId = company.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      metadata: { clerkUserId: userId, companyId: company.id },
    });
    customerId = customer.id;
    await db.company.update({
      where: { id: company.id },
      data: { stripeCustomerId: customerId },
    });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  let session;
  try {
    session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/dashboard?upgraded=1`,
      cancel_url: `${appUrl}/#pricing`,
      subscription_data: {
        trial_period_days: 14,
        metadata: { companyId: company.id, plan },
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Stripe error";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  return NextResponse.json({ url: session.url });
}
