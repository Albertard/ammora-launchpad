import { NextResponse } from "next/server";
import { loadDb, getToken } from "@/lib/store";
import { quoteBuy, quoteSell, formatWeth } from "@/lib/curve";

export const dynamic = "force-dynamic";

// DEMO quote only. Live quotes must come from the SDK against the real curve.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { tokenId, side, amountWeth, amountTokens, slippageBps = 100 } = body as {
    tokenId?: string; side?: "buy" | "sell"; amountWeth?: number; amountTokens?: number; slippageBps?: number;
  };
  if (!tokenId || (side !== "buy" && side !== "sell")) {
    return NextResponse.json({ error: "tokenId and side (buy|sell) are required" }, { status: 400 });
  }
  const db = loadDb();
  const token = getToken(db, tokenId);
  if (!token) return NextResponse.json({ error: "Token not found" }, { status: 404 });
  if (token.phase === "graduated") {
    return NextResponse.json({ error: "Token graduated: curve trading is closed. Use the graduated pool (live-mode feature)." }, { status: 409 });
  }
  const tokenReserve = (token.totalSupplyRaw * 80n) / 100n; // sale allocation on curve
  const quoteReserve = token.quoteReserveRaw;
  if (side === "buy") {
    if (!amountWeth || amountWeth <= 0) return NextResponse.json({ error: "amountWeth must be > 0" }, { status: 400 });
    const q = quoteBuy(quoteReserve, tokenReserve, BigInt(Math.round(amountWeth * 1e18)));
    const minReceived = (q.tokensOut * BigInt(10000 - slippageBps)) / 10000n;
    return NextResponse.json({
      mode: "DEMO", side, tokensOut: q.tokensOut.toString(), fee: q.fee.toString(),
      priceImpactPct: q.priceImpactPct, minReceived: `${formatWeth(minReceived)} ${token.symbol}`,
      quoteReserveAfter: (quoteReserve + BigInt(Math.round(amountWeth * 1e18)) - q.fee).toString(),
    });
  }
  if (!amountTokens || amountTokens <= 0) return NextResponse.json({ error: "amountTokens must be > 0" }, { status: 400 });
  const q = quoteSell(quoteReserve, tokenReserve, BigInt(Math.round(amountTokens * 1e18)));
  const minReceived = (q.quoteOut * BigInt(10000 - slippageBps)) / 10000n;
  return NextResponse.json({
    mode: "DEMO", side, quoteOut: q.quoteOut.toString(), fee: q.fee.toString(),
    priceImpactPct: q.priceImpactPct, minReceived: `${formatWeth(minReceived)} WETH`,
    quoteReserveAfter: (quoteReserve - q.quoteOut - q.fee).toString(),
  });
}
