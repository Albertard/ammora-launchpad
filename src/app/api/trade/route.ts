import { NextResponse } from "next/server";
import { loadDb, saveDb, getToken } from "@/lib/store";
import { quoteBuy, quoteSell, formatWeth } from "@/lib/curve";

export const dynamic = "force-dynamic";

// DEMO trade execution: updates the local ledger only. No wallet, no tx.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { tokenId, side, amountWeth, amountTokens } = body as {
    tokenId?: string; side?: "buy" | "sell"; amountWeth?: number; amountTokens?: number;
  };
  if (!tokenId || (side !== "buy" && side !== "sell")) {
    return NextResponse.json({ error: "tokenId and side (buy|sell) are required" }, { status: 400 });
  }
  const db = loadDb();
  const token = getToken(db, tokenId);
  if (!token) return NextResponse.json({ error: "Token not found" }, { status: 404 });
  if (token.phase === "graduated") {
    return NextResponse.json({ error: "Token graduated: curve trading is closed." }, { status: 409 });
  }
  const idx = db.tokens.findIndex((t) => t.id === token.id);
  const tokenReserve = (token.totalSupplyRaw * 80n) / 100n;
  const quoteReserve = token.quoteReserveRaw;
  let receipt = "";
  let detail = "";
  if (side === "buy") {
    if (!amountWeth || amountWeth <= 0) return NextResponse.json({ error: "amountWeth must be > 0" }, { status: 400 });
    const q = quoteBuy(quoteReserve, tokenReserve, BigInt(Math.round(amountWeth * 1e18)));
    const newReserve = quoteReserve + BigInt(Math.round(amountWeth * 1e18)) - q.fee;
    db.tokens[idx] = { ...db.tokens[idx], quoteReserveRaw: newReserve.toString() };
    const tokensNum = Number(q.tokensOut) / 1e18;
    const h = db.holdings.find((x) => x.tokenId === token.id);
    if (h) { h.tokens += tokensNum; h.costWeth += amountWeth; } else db.holdings.push({ tokenId: token.id, tokens: tokensNum, costWeth: amountWeth });
    const id = `demo-${Date.now()}`;
    db.trades.unshift({ id, tokenId: token.id, side: "buy", amountWeth, amountTokens: tokensNum, maker: "demo-you", timeAgoMin: 0, demo: true });
    db.journal.unshift({ id: `j-${id}`, kind: "trade", label: `Bought ${formatWeth(q.tokensOut)} ${token.symbol} for ${amountWeth} WETH (DEMO)`, hash: `0xdemo${Date.now().toString(16).padStart(56, "0")}`, at: new Date().toISOString(), status: "success" });
    receipt = `DEMO receipt ${id}`;
    detail = `Received ${formatWeth(q.tokensOut)} ${token.symbol}; fee ${formatWeth(q.fee)} WETH; curve reserve now ${formatWeth(newReserve)} WETH.`;
  } else {
    if (!amountTokens || amountTokens <= 0) return NextResponse.json({ error: "amountTokens must be > 0" }, { status: 400 });
    const q = quoteSell(quoteReserve, tokenReserve, BigInt(Math.round(amountTokens * 1e18)));
    const newReserve = quoteReserve - q.quoteOut - q.fee;
    if (newReserve <= 0n) return NextResponse.json({ error: "Sell too large for the curve reserve." }, { status: 400 });
    const h = db.holdings.find((x) => x.tokenId === token.id);
    if (!h || h.tokens < amountTokens) return NextResponse.json({ error: `Insufficient DEMO balance. You hold ${h ? h.tokens.toLocaleString() : 0} ${token.symbol} in DEMO.` }, { status: 400 });
    h.tokens -= amountTokens;
    db.tokens[idx] = { ...db.tokens[idx], quoteReserveRaw: newReserve.toString() };
    const id = `demo-${Date.now()}`;
    db.trades.unshift({ id, tokenId: token.id, side: "sell", amountWeth: Number(q.quoteOut) / 1e18, amountTokens, maker: "demo-you", timeAgoMin: 0, demo: true });
    db.journal.unshift({ id: `j-${id}`, kind: "trade", label: `Sold ${amountTokens.toLocaleString()} ${token.symbol} for ${formatWeth(q.quoteOut)} WETH (DEMO)`, hash: `0xdemo${Date.now().toString(16).padStart(56, "0")}`, at: new Date().toISOString(), status: "success" });
    receipt = `DEMO receipt ${id}`;
    detail = `Received ${formatWeth(q.quoteOut)} WETH; fee ${formatWeth(q.fee)} WETH; curve reserve now ${formatWeth(newReserve)} WETH.`;
  }
  saveDb(db);
  return NextResponse.json({ mode: "DEMO", receipt, detail });
}
