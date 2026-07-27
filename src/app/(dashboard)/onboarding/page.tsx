"use client";

import { useEffect, useState } from "react";

interface Photo {
  id: string;
  url: string;
}

interface ChurchData {
  id: string;
  name: string;
  logoUrl: string | null;
  brandColorPrimary: string;
  brandColorSecondary: string;
  subscriptionTier: "FREE" | "PAID";
  photoLibrary: Photo[];
}

export default function OnboardingPage() {
  const [church, setChurch] = useState<ChurchData | null>(null);
  const [primary, setPrimary] = useState("#3B5BDB");
  const [secondary, setSecondary] = useState("#1E2A5A");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/church")
      .then((res) => res.json())
      .then((data: ChurchData) => {
        setChurch(data);
        setPrimary(data.brandColorPrimary);
        setSecondary(data.brandColorSecondary);
      });
  }, []);

  async function saveBrandColors(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/church", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ brandColorPrimary: primary, brandColorSecondary: secondary }),
    });
    setSaving(false);
    setMessage(res.ok ? "Brand colors saved." : "Could not save brand colors.");
  }

  async function uploadFile(file: File, kind: "logo" | "photo") {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", kind);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error ?? "Upload failed.");
      return;
    }
    const refreshed = await fetch("/api/church").then((r) => r.json());
    setChurch(refreshed);
    setMessage("Upload successful.");
  }

  if (!church) return <p>Loading…</p>;

  const isFree = church.subscriptionTier === "FREE";

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-2xl font-bold text-brand-dark">Brand setup</h1>
        <p className="mt-1 text-gray-600">
          Set your church&apos;s colors and (on the paid plan) upload your logo and photos so every
          graphic looks like it came from your team.
        </p>
      </div>

      {message && <p className="rounded-md bg-blue-50 px-4 py-2 text-sm text-blue-800">{message}</p>}

      <form onSubmit={saveBrandColors} className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="font-semibold">Brand colors</h2>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            Primary
            <input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            Secondary
            <input type="color" value={secondary} onChange={(e) => setSecondary(e.target.value)} />
          </label>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="w-fit rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save colors"}
        </button>
      </form>

      <div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="font-semibold">Logo</h2>
        {isFree ? (
          <p className="text-sm text-gray-500">
            Logo uploads are a paid-plan feature. Free tier posts use built-in styles with a small
            watermark. <a href="/billing" className="text-brand hover:underline">Upgrade</a> to add
            your own logo.
          </p>
        ) : (
          <>
            {church.logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={church.logoUrl} alt="Church logo" className="h-20 w-20 object-contain" />
            )}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "logo")}
            />
          </>
        )}
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="font-semibold">Photo library (up to 10)</h2>
        {isFree ? (
          <p className="text-sm text-gray-500">
            Photo uploads require the paid plan. <a href="/billing" className="text-brand hover:underline">Upgrade</a> to
            feature your congregation in behind-the-scenes posts.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-3">
              {church.photoLibrary.map((photo) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={photo.id} src={photo.url} alt="" className="h-20 w-20 rounded object-cover" />
              ))}
            </div>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "photo")}
            />
          </>
        )}
      </div>
    </div>
  );
}
