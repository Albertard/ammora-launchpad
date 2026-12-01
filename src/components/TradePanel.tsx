"use client";
import { useState } from "react";
import { formatWeth } from "@/lib/curve";

export default function TradePanel({ tokenId, symbol, phase }: { tokenId: string; symbol: string; phase: string }) {
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("0.1");
  const [slippage, setSlippage] = useState("1");
  const [quote, setQuote] = useState<null | { tokensOut?: string; quoteOut?: string; fee: string; priceImpactPct: number; minReceived?: string }>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const getQuote = async () => {
    setError(null); setResult(null);
    const amt = Number(amount);
    if (!amt || amt <= 0) { setError("Enter an amount greater than 0."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tokenId, side, amountWeth: side === "buy" ? amt : undefined, amountTokens: side === "sell" ? amt : undefined, slippageBps: Math.round(Number(slippage) * 100) }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Quote failed");
      setQuote(j);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };

  const execute = async () => {
    if (!quote) return;
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/trade", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tokenId, side, amountWeth: side === "buy" ? Number(amount) : undefined, amountTokens: side === "sell" ? Number(amount) : undefined }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Trade failed");
      setResult(`DEMO ${side} executed: ${j.receipt}. ${j.detail}`);
      setQuote(null);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Trade {symbol} <span className="badge badge-demo">DEMO</span></h3>
      {phase === "graduated" && <p className="small muted">This token graduated. Curve trading is closed; use the graduated pool (pool trading is a live-mode feature — shown as unavailable in DEMO).</p>}
      <div className="tabs" role="tablist">
        <button className={side === "buy" ? "active" : ""} onClick={() => { setSide("buy"); setQuote(null); }}>Buy</button>
        <button className={side === "sell" ? "active" : ""} onClick={() => { setSide("sell"); setQuote(null); }}>Sell</button>
      </div>
      <label className="small muted">{side === "buy" ? "Pay (WETH)" : "Sell (tokens)"}</label>
      <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount" />
      <div style={{ marginTop: 8 }}>
        <label className="small muted">Slippage tolerance (%)</label>
        <input type="number" min="0.1" max="50" step="0.1" value={slippage} onChange={(e) => setSlippage(e.target.value)} aria-label="Slippage" />
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button className="btn btn-secondary" onClick={getQuote} disabled={busy || phase === "graduated"}>Get quote</button>
        <button className="btn" onClick={execute} disabled={busy || !quote || phase === "graduated"}>Review &amp; execute (DEMO)</button>
      </div>
      {quote && (
        <dl className="kv" style={{ marginTop: 12 }}>
          <dt>You receive (est.)</dt><dd>{quote.tokensOut ? `${formatWeth(BigInt(quote.tokensOut))} ${symbol}` : `${formatWeth(BigInt(quote.quoteOut || "0"))} WETH`}</dd>
          <dt>Fee (1% DEMO)</dt><dd>{formatWeth(BigInt(quote.fee))} WETH</dd>
          <dt>Price impact</dt><dd>{quote.priceImpactPct.toFixed(2)}%</dd>
          {quote.minReceived && <><dt>Minimum received</dt><dd>{quote.minReceived}</dd></>}
        </dl>
      )}
      {error && <div className="notice notice-red" style={{ marginTop: 12 }}>{error}</div>}
      {result && <div className="notice notice-green" style={{ marginTop: 12 }}>{result}</div>}
      <p className="small muted" style={{ marginTop: 12 }}>DEMO trade: no wallet, no transaction, no real funds. Amounts update the local demo ledger only. Live trading requires a connected wallet on GIWA Sepolia (91342) and an approved Config.</p>
    </div>
  );
}
