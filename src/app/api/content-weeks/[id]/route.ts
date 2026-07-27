import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireChurch } from "@/lib/session";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const church = await requireChurch();
  if (!church) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const week = await prisma.contentWeek.findUnique({
    where: { id },
    include: { posts: { orderBy: [{ postType: "asc" }, { platform: "asc" }] } },
  });

  if (!week || week.churchId !== church.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(week);
}
