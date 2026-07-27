import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireChurch } from "@/lib/session";
import { stripe, PAID_TIER_PRICE_ID } from "@/lib/stripe";

export async function POST(request: Request) {
  const church = await requireChurch();
  if (!church) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const origin = request.headers.get("origin") ?? process.env.APP_URL ?? "http://localhost:3000";

  let customerId = church.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      name: church.name,
      metadata: { churchId: church.id },
    });
    customerId = customer.id;
    await prisma.church.update({
      where: { id: church.id },
      data: { stripeCustomerId: customerId },
    });
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: PAID_TIER_PRICE_ID, quantity: 1 }],
    success_url: `${origin}/billing?success=true`,
    cancel_url: `${origin}/billing?canceled=true`,
    metadata: { churchId: church.id },
  });

  return NextResponse.json({ url: checkoutSession.url });
}
