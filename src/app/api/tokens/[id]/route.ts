import { NextResponse } from "next/server";
import { loadDb, getToken } from "@/lib/store";
import { candlesFor, tradesFor, holdersFor } from "@/lib/demo-data";
import { graduationProgress } from "@/lib/curve";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = loadDb();
  const token = getToken(db, id);
  if (!token) return NextResponse.json({ error: "Token not found (DEMO dataset has 12 fictional tokens)" }, { status: 404 });
  return NextResponse.json({
    mode: "DEMO",
    token: { ...token, quoteReserveRaw: token.quoteReserveRaw.toString(), totalSupplyRaw: token.totalSupplyRaw.toString() },
    graduation: graduationProgress(token.quoteReserveRaw),
    candles: candlesFor(token.id),
    trades: tradesFor(token.id),
    holders: holdersFor(token.id),
  });
}
