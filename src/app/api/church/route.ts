import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireChurch } from "@/lib/session";

export async function GET() {
  const church = await requireChurch();
  if (!church) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const withPhotos = await prisma.church.findUnique({
    where: { id: church.id },
    include: { photoLibrary: true },
  });

  return NextResponse.json(withPhotos);
}

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  brandColorPrimary: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  brandColorSecondary: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export async function PATCH(request: Request) {
  const church = await requireChurch();
  if (!church) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const updated = await prisma.church.update({
    where: { id: church.id },
    data: parsed.data,
  });

  return NextResponse.json(updated);
}
