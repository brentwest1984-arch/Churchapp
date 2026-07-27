import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireChurch } from "@/lib/session";

const updateSchema = z.object({
  captionText: z.string().min(1).optional(),
  status: z.enum(["DRAFT", "APPROVED"]).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; postId: string }> }
) {
  const church = await requireChurch();
  if (!church) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, postId } = await params;
  const post = await prisma.generatedPost.findUnique({
    where: { id: postId },
    include: { contentWeek: true },
  });
  if (!post || post.contentWeekId !== id || post.contentWeek.churchId !== church.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const updated = await prisma.generatedPost.update({
    where: { id: post.id },
    data: parsed.data,
  });

  return NextResponse.json(updated);
}
