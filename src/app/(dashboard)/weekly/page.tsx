"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface ContentWeekSummary {
  id: string;
  date: string;
  scriptureRef: string | null;
  sermonTitle: string | null;
  _count: { posts: number };
}

export default function WeeklyPage() {
  const router = useRouter();
  const [weeks, setWeeks] = useState<ContentWeekSummary[]>([]);
  const [scriptureRef, setScriptureRef] = useState("");
  const [sermonTitle, setSermonTitle] = useState("");
  const [date, setDate] = useState("");
  const [blurb, setBlurb] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function loadWeeks() {
    fetch("/api/content-weeks")
      .then((res) => res.json())
      .then(setWeeks);
  }

  useEffect(loadWeeks, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/content-weeks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scriptureRef: scriptureRef || undefined,
        sermonTitle: sermonTitle || undefined,
        date,
        blurb: blurb || undefined,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }

    router.push(`/weekly/${data.id}`);
  }

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-2xl font-bold text-brand-dark">This week&apos;s input</h1>
        <p className="mt-1 text-gray-600">
          Give us a scripture reference or sermon title and the service date — under two minutes,
          then review your generated week of content.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Scripture reference (e.g. John 3:16)"
            value={scriptureRef}
            onChange={(e) => setScriptureRef(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2"
          />
          <input
            type="text"
            placeholder="Sermon title (optional if scripture given)"
            value={sermonTitle}
            onChange={(e) => setSermonTitle(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2"
          />
        </div>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="w-fit rounded-md border border-gray-300 px-3 py-2"
        />
        <textarea
          placeholder="Optional theme / blurb for the week"
          value={blurb}
          onChange={(e) => setBlurb(e.target.value)}
          rows={3}
          className="rounded-md border border-gray-300 px-3 py-2"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-fit rounded-md bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
        >
          {loading ? "Generating your week…" : "Generate this week's content"}
        </button>
      </form>

      <div>
        <h2 className="mb-3 font-semibold">Past weeks</h2>
        <ul className="flex flex-col gap-2">
          {weeks.map((week) => (
            <li key={week.id}>
              <Link
                href={`/weekly/${week.id}`}
                className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 hover:border-brand"
              >
                <span>
                  {new Date(week.date).toDateString()} —{" "}
                  {week.sermonTitle || week.scriptureRef || "Untitled"}
                </span>
                <span className="text-sm text-gray-500">{week._count.posts} posts</span>
              </Link>
            </li>
          ))}
          {weeks.length === 0 && <p className="text-sm text-gray-500">No weeks generated yet.</p>}
        </ul>
      </div>
    </div>
  );
}
