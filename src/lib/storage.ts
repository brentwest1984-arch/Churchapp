import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

/**
 * Local-disk storage adapter. Swap for an S3-compatible implementation
 * (same signature) when moving to production/multi-instance hosting.
 */

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
const RENDERS_DIR = path.join(process.cwd(), "public", "renders");

export async function saveUpload(buffer: Buffer, extension: string): Promise<string> {
  await mkdir(UPLOADS_DIR, { recursive: true });
  const filename = `${randomUUID()}.${extension}`;
  await writeFile(path.join(UPLOADS_DIR, filename), buffer);
  return `/uploads/${filename}`;
}

export async function saveRender(buffer: Buffer, filename: string): Promise<string> {
  await mkdir(RENDERS_DIR, { recursive: true });
  await writeFile(path.join(RENDERS_DIR, filename), buffer);
  return `/renders/${filename}`;
}

export function resolveStoredPath(publicUrl: string): string {
  return path.join(process.cwd(), publicUrl.replace(/^\//, ""));
}
