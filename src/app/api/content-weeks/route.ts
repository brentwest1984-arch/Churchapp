import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireChurch } from "@/lib/session";
import { lookupVerse } from "@/lib/bible";
import { generateContentWeekPosts } from "@/lib/generate";

const FREE_TIER_WEEKLY_CAP = 1;

export async function GET() {
  const church = await requireChurch();
  if (!church) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const weeks = await prisma.contentWeek.findMany({
    where: { churchId: church.id },
    orderBy: { date: "desc" },
    include: { _count: { select: { posts: true } } },
  });

  return NextResponse.json(weeks);
}

const createSchema = z.object({
  scriptureRef: z.string().trim().min(1).optional(),
  sermonTitle: z.string().trim().min(1).optional(),
  date: z.coerce.date(),
  blurb: z.string().trim().optional(),
});

export async function POST(request: Request) {
  const church = await requireChurch();
  if (!church) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  if (!parsed.data.scriptureRef && !parsed.data.sermonTitle) {
    return NextResponse.json(
      { error: "Provide a scripture reference or a sermon title." },
      { status: 400 }
    );
  }

  if (church.subscriptionTier === "FREE") {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentCount = await prisma.contentWeek.count({
      where: { churchId: church.id, createdAt: { gte: sevenDaysAgo } },
    });
    if (recentCount >= FREE_TIER_WEEKLY_CAP) {
      return NextResponse.json(
        { error: "Free tier is limited to one generated week every 7 days. Upgrade for unlimited weeks." },
        { status: 403 }
      );
    }
  }

  let scriptureText: string | undefined;
  if (parsed.data.scriptureRef) {
    try {
      const verse = await lookupVerse(parsed.data.scriptureRef, church.preferredTranslation);
      scriptureText = verse.text;
    } catch {
      // Non-fatal: fall back to sermon title / blurb only in the rendered graphic.
    }
  }

  const contentWeek = await prisma.contentWeek.create({
    data: {
      churchId: church.id,
      scriptureRef: parsed.data.scriptureRef,
      scriptureText,
      sermonTitle: parsed.data.sermonTitle,
      date: parsed.data.date,
      blurb: parsed.data.blurb,
    },
  });

  await generateContentWeekPosts(contentWeek.id);

  const full = await prisma.contentWeek.findUnique({
    where: { id: contentWeek.id },
    include: { posts: true },
  });

  return NextResponse.json(full, { status: 201 });
}
