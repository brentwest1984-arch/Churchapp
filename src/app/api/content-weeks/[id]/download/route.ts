import { NextResponse } from "next/server";
import { ZipArchive } from "archiver";
import path from "path";
import { prisma } from "@/lib/db";
import { requireChurch } from "@/lib/session";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const church = await requireChurch();
  if (!church) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const week = await prisma.contentWeek.findUnique({
    where: { id },
    include: { posts: true },
  });
  if (!week || week.churchId !== church.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const archive = new ZipArchive({ zlib: { level: 9 } });
  const chunks: Buffer[] = [];

  archive.on("data", (chunk: Buffer) => chunks.push(chunk));

  const finished = new Promise<Buffer>((resolve, reject) => {
    archive.on("end", () => resolve(Buffer.concat(chunks)));
    archive.on("error", reject);
  });

  let captionsFile = `Content for week of ${week.date.toDateString()}\n\n`;

  for (const post of week.posts) {
    if (post.imageUrl) {
      const filePath = path.join(process.cwd(), "public", post.imageUrl.replace(/^\//, ""));
      archive.file(filePath, {
        name: `${post.postType.toLowerCase()}_${post.platform.toLowerCase()}.png`,
      });
    }
    captionsFile += `--- ${post.postType} (${post.platform}) ---\n${post.captionText}\n\n`;
  }

  archive.append(captionsFile, { name: "captions.txt" });
  archive.finalize();

  const buffer = await finished;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="week-${week.id}.zip"`,
    },
  });
}
