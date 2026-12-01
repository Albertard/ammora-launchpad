import { NextResponse } from "next/server";
import { loadDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const db = loadDb();
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").toLowerCase();
  const phase = url.searchParams.get("phase") || "";
  const sort = url.searchParams.get("sort") || "marketCap";
  let tokens = db.tokens.map((t) => ({ ...t }));
  if (q) tokens = tokens.filter((t) => t.name.toLowerCase().includes(q) || t.symbol.toLowerCase().includes(q) || t.address.toLowerCase().includes(q));
  if (phase) tokens = tokens.filter((t) => t.phase === phase || (phase === "near-graduation" && t.phase === "near-graduation"));
  const key = (t: (typeof tokens)[number]) => (sort === "volume" ? t.volume24hWeth : sort === "holders" ? t.holders : sort === "change" ? t.change24hPct : t.marketCapWeth);
  tokens.sort((a, b) => key(b) - key(a));
  return NextResponse.json({ mode: "DEMO", count: tokens.length, tokens });
}
