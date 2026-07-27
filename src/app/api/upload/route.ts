import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireChurch } from "@/lib/session";
import { saveUpload } from "@/lib/storage";

const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  const church = await requireChurch();
  if (!church) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (church.subscriptionTier === "FREE") {
    return NextResponse.json(
      { error: "Logo and photo uploads require the paid plan. Free tier uses built-in styles." },
      { status: 403 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const kind = formData.get("kind"); // "logo" | "photo"

  if (!(file instanceof File) || (kind !== "logo" && kind !== "photo")) {
    return NextResponse.json({ error: "Missing file or kind." }, { status: 400 });
  }

  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    return NextResponse.json({ error: "Unsupported file type." }, { status: 400 });
  }

  const MAX_BYTES = 8 * 1024 * 1024;
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large (max 8MB)." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const url = await saveUpload(buffer, extension);

  if (kind === "logo") {
    await prisma.church.update({ where: { id: church.id }, data: { logoUrl: url } });
  } else {
    const photoCount = await prisma.photo.count({ where: { churchId: church.id } });
    if (photoCount >= 10) {
      return NextResponse.json({ error: "Photo library capped at 10 photos." }, { status: 400 });
    }
    await prisma.photo.create({ data: { churchId: church.id, url } });
  }

  return NextResponse.json({ url }, { status: 201 });
}
