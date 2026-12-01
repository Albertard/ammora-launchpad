import { NextResponse } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

export const dynamic = "force-dynamic";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

// DEMO local storage adapter: files land in public/uploads and are served
// by the app itself. A production storage provider (Cloudinary / Supabase /
// Pinata) is connected from the Operator → Media and storage panel.
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  if (!ALLOWED.has(file.type)) return NextResponse.json({ error: `Unsupported type ${file.type}. Use PNG, JPEG, WebP or GIF.` }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "File larger than 5 MB." }, { status: 400 });
  const ext = file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : file.type === "image/webp" ? "webp" : "gif";
  const name = `${randomUUID()}.${ext}`;
  const dir = join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const buf = Buffer.from(await file.arrayBuffer());
  await writeFile(join(dir, name), buf);
  return NextResponse.json({ mode: "DEMO", url: `/uploads/${name}`, size: file.size, type: file.type, provider: "local-demo-storage" });
}
