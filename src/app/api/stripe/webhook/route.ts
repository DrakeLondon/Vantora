/**
 * POST /api/stripe/webhook
 * Handles Stripe subscription lifecycle events.
 */

import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/client";
import { db } from "@/lib/db";
import type Stripe from "stripe";

const PLAN_MAP: Record<string, "STARTER" | "PROFESSIONAL" | "ENTERPRISE"> = {
  starter:      "STARTER",
  professional: "PROFESSIONAL",
  enterprise:   "ENTERPRISE",
};

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig!, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const companyId = sub.metadata?.companyId;
      const plan = sub.metadata?.plan;
      if (!companyId || !plan) break;

      const dbPlan = PLAN_MAP[plan] ?? "STARTER";
      const isActive = sub.status === "active" || sub.status === "trialing";

      await db.company.update({
        where: { id: companyId },
        data: {
          plan: isActive ? dbPlan : "TRIAL",
          stripeSubId: sub.id,
          trialEndsAt: sub.trial_end ? new Date(sub.trial_end * 1000) : null,
        },
      });
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const companyId = sub.metadata?.companyId;
      if (!companyId) break;
      await db.company.update({
        where: { id: companyId },
        data: { plan: "TRIAL", stripeSubId: null },
      });
      break;
    }
  }

  return NextResponse.json({ received: true });
}
