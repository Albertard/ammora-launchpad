import { NextResponse } from "next/server";
import { loadDb, saveDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = loadDb();
  return NextResponse.json({ mode: "DEMO", drafts: db.drafts });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { id, name, symbol, description, website, twitter, telegram, configId, firstBuyWeth } = body as Record<string, string | number | undefined>;
  if (!name || !symbol) return NextResponse.json({ error: "name and symbol are required" }, { status: 400 });
  if (String(configId) === "6") {
    return NextResponse.json({ error: "Config #6 is blocked for new launches (known non-graduating GIWA config). Choose the reviewed 6.5 WETH policy instead." }, { status: 409 });
  }
  const db = loadDb();
  const draft = {
    id: typeof id === "string" && id ? id : `draft-${Date.now()}`,
    name: String(name), symbol: String(symbol).toUpperCase(), description: String(description || ""),
    website: String(website || ""), twitter: String(twitter || ""), telegram: String(telegram || ""),
    configId: String(configId || "5"), firstBuyWeth: Number(firstBuyWeth || 0),
    updatedAt: new Date().toISOString(),
  };
  const i = db.drafts.findIndex((d) => d.id === draft.id);
  if (i >= 0) db.drafts[i] = draft; else db.drafts.push(draft);
  saveDb(db);
  return NextResponse.json({ mode: "DEMO", draft });
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id") || "";
  const db = loadDb();
  db.drafts = db.drafts.filter((d) => d.id !== id);
  saveDb(db);
  return NextResponse.json({ mode: "DEMO", deleted: id });
}
