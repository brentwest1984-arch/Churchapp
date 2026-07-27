import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2024-06-20",
});

export const PAID_TIER_PRICE_ID = process.env.STRIPE_PAID_PRICE_ID ?? "";
