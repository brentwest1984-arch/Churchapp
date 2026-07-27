"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface Post {
  id: string;
  postType: "ANNOUNCEMENT" | "VERSE_GRAPHIC" | "BEHIND_THE_SCENES";
  platform: "INSTAGRAM_FEED" | "STORY_REEL" | "TWITTER" | "SQUARE";
  captionText: string;
  imageUrl: string | null;
  status: "DRAFT" | "APPROVED";
  suggestedAt: string | null;
}

interface Week {
  id: string;
  date: string;
  scriptureRef: string | null;
  sermonTitle: string | null;
  posts: Post[];
}

const PLATFORM_LABEL: Record<Post["platform"], string> = {
  INSTAGRAM_FEED: "Instagram / Facebook feed",
  STORY_REEL: "Stories / Reels / TikTok",
  TWITTER: "X (Twitter)",
  SQUARE: "Square (universal)",
};

const POST_TYPE_LABEL: Record<Post["postType"], string> = {
  ANNOUNCEMENT: "Announcement",
  VERSE_GRAPHIC: "Verse graphic",
  BEHIND_THE_SCENES: "Behind the scenes",
};

export default function WeeklyDetailPage() {
  const params = useParams<{ id: string }>();
  const [week, setWeek] = useState<Week | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  function load() {
    fetch(`/api/content-weeks/${params.id}`)
      .then((res) => res.json())
      .then(setWeek);
  }

  useEffect(load, [params.id]);

  async function updatePost(postId: string, patch: Partial<Pick<Post, "captionText" | "status">>) {
    setSavingId(postId);
    await fetch(`/api/content-weeks/${params.id}/posts/${postId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    load();
    setSavingId(null);
  }

  if (!week) return <p>Loading…</p>;

  const grouped = week.posts.reduce<Record<string, Post[]>>((acc, post) => {
    acc[post.postType] = acc[post.postType] ?? [];
    acc[post.postType].push(post);
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-dark">
            {new Date(week.date).toDateString()}
          </h1>
          <p className="text-gray-600">{week.sermonTitle || week.scriptureRef}</p>
        </div>
        <a
          href={`/api/content-weeks/${week.id}/download`}
          className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Download all assets (.zip)
        </a>
      </div>

      {Object.entries(grouped).map(([postType, posts]) => (
        <section key={postType} className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">{POST_TYPE_LABEL[postType as Post["postType"]]}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {posts.map((post) => (
              <div key={post.id} className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase text-gray-500">
                  {PLATFORM_LABEL[post.platform]}
                </p>
                {post.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={post.imageUrl} alt="" className="w-full rounded object-cover" />
                )}
                <textarea
                  value={post.captionText}
                  onChange={(e) =>
                    setWeek((prev) =>
                      prev
                        ? {
                            ...prev,
                            posts: prev.posts.map((p) =>
                              p.id === post.id ? { ...p, captionText: e.target.value } : p
                            ),
                          }
                        : prev
                    )
                  }
                  onBlur={(e) => updatePost(post.id, { captionText: e.target.value })}
                  rows={4}
                  className="rounded-md border border-gray-300 px-2 py-1 text-sm"
                />
                <button
                  onClick={() =>
                    updatePost(post.id, {
                      status: post.status === "APPROVED" ? "DRAFT" : "APPROVED",
                    })
                  }
                  disabled={savingId === post.id}
                  className={`rounded-md px-3 py-1.5 text-sm font-semibold ${
                    post.status === "APPROVED"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {post.status === "APPROVED" ? "Approved ✓" : "Approve"}
                </button>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
