import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, workspaces, subscriptions } from "@leadkit/db";
import { getStripe } from "@/lib/stripe";
import type Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json(
      { status: "fail", message: "Missing signature" },
      { status: 400 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { status: "fail", message: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  const stripe = getStripe();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch {
    return NextResponse.json(
      { status: "fail", message: "Invalid signature" },
      { status: 400 }
    );
  }

  const db = getDb();

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const customerId =
        typeof sub.customer === "string" ? sub.customer : sub.customer.id;

      const [workspace] = await db
        .select()
        .from(workspaces)
        .where(eq(workspaces.stripeCustomerId, customerId))
        .limit(1);

      if (!workspace) break;

      const priceId =
        sub.items.data[0]?.price?.id ?? "";

      // Determine tier from price
      const proPriceId = process.env.STRIPE_PRICE_INDIE;
      const businessPriceId = process.env.STRIPE_PRICE_PRO;
      let tier = "free";
      if (priceId === proPriceId) tier = "pro";
      else if (priceId === businessPriceId) tier = "business";

      // Update workspace tier
      await db
        .update(workspaces)
        .set({
          tier,
          stripeSubscriptionId: sub.id,
          updatedAt: new Date(),
        })
        .where(eq(workspaces.id, workspace.id));

      // Upsert subscription record
      const [existing] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.stripeSubscriptionId, sub.id))
        .limit(1);

      const periodStart = new Date(sub.start_date * 1000);
      // Estimate period end as 30 days from start if not available
      const periodEnd = sub.cancel_at
        ? new Date(sub.cancel_at * 1000)
        : new Date(periodStart.getTime() + 30 * 24 * 60 * 60 * 1000);

      const subData = {
        workspaceId: workspace.id,
        stripeSubscriptionId: sub.id,
        stripePriceId: priceId,
        status: sub.status,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: sub.cancel_at_period_end,
        updatedAt: new Date(),
      };

      if (existing) {
        await db
          .update(subscriptions)
          .set(subData)
          .where(eq(subscriptions.id, existing.id));
      } else {
        await db.insert(subscriptions).values(subData);
      }
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const customerId =
        typeof sub.customer === "string" ? sub.customer : sub.customer.id;

      const [workspace] = await db
        .select()
        .from(workspaces)
        .where(eq(workspaces.stripeCustomerId, customerId))
        .limit(1);

      if (!workspace) break;

      await db
        .update(workspaces)
        .set({
          tier: "free",
          stripeSubscriptionId: null,
          updatedAt: new Date(),
        })
        .where(eq(workspaces.id, workspace.id));

      await db
        .update(subscriptions)
        .set({ status: "canceled", updatedAt: new Date() })
        .where(eq(subscriptions.stripeSubscriptionId, sub.id));
      break;
    }
  }

  return NextResponse.json({ received: true });
}
