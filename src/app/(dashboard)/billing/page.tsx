"use client";

import { useEffect, useState } from "react";

interface ChurchData {
  subscriptionTier: "FREE" | "PAID";
}

export default function BillingPage() {
  const [church, setChurch] = useState<ChurchData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/church")
      .then((res) => res.json())
      .then(setChurch);
  }, []);

  async function upgrade() {
    setLoading(true);
    const res = await fetch("/api/stripe/checkout", { method: "POST" });
    const data = await res.json();
    setLoading(false);
    if (data.url) window.location.href = data.url;
  }

  if (!church) return <p>Loading…</p>;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-brand-dark">Billing</h1>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-500">Current plan</p>
        <p className="text-xl font-semibold">
          {church.subscriptionTier === "PAID" ? "Paid — full access" : "Free"}
        </p>
      </div>

      {church.subscriptionTier === "FREE" && (
        <div className="rounded-lg border border-brand bg-blue-50 p-6">
          <h2 className="font-semibold text-brand-dark">Upgrade for $15–20/mo</h2>
          <ul className="my-3 list-inside list-disc text-sm text-gray-700">
            <li>Your own logo + photo uploads</li>
            <li>Full brand customization</li>
            <li>Unlimited weekly content</li>
            <li>No watermark</li>
          </ul>
          <button
            onClick={upgrade}
            disabled={loading}
            className="rounded-md bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
          >
            {loading ? "Redirecting…" : "Upgrade now"}
          </button>
        </div>
      )}
    </div>
  );
}
