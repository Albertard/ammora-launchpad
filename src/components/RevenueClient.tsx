"use client";
import { useState } from "react";
import Link from "next/link";
import { fmtWeth } from "@/lib/format";

export default function RevenueClient({ initial }: { initial: { feeVaultClaimable: number; partnerClaimable: number; lpClaimable: number; claimedTotal: number } }) {
  const [rev, setRev] = useState(initial);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const claim = async (source: "feeVault" | "partner" | "lp") => {
    setBusy(true); setMsg("");
    // DEMO claim: local ledger only. Live claims verify actual recipient balance changes.
    await new Promise((r) => setTimeout(r, 400));
    const key = source === "feeVault" ? "feeVaultClaimable" : source === "partner" ? "partnerClaimable" : "lpClaimable";
    const amount = rev[key];
    if (amount <= 0) { setMsg(`Nothing claimable from ${source} in DEMO.`); setBusy(false); return; }
    setRev({ ...rev, [key]: 0, claimedTotal: rev.claimedTotal + amount });
    setMsg(`DEMO claim recorded: ${amount.toFixed(4)} WETH from ${source}. (A live claim would verify the actual received amount on-chain; a zero claim is not payment.)`);
    setBusy(false);
  };

  return (
    <>
      <div className="grid grid-3">
        <div className="card"><h3>FeeVault</h3><p style={{ fontSize: 22, fontWeight: 700 }}>{fmtWeth(rev.feeVaultClaimable, 4)}</p><p className="small muted">Trading-fee share, claimable</p><button className="btn" disabled={busy || rev.feeVaultClaimable <= 0} onClick={() => claim("feeVault")}>Claim (DEMO)</button></div>
        <div className="card"><h3>Partner</h3><p style={{ fontSize: 22, fontWeight: 700 }}>{fmtWeth(rev.partnerClaimable, 4)}</p><p className="small muted">Partner-program share, claimable</p><button className="btn" disabled={busy || rev.partnerClaimable <= 0} onClick={() => claim("partner")}>Claim (DEMO)</button></div>
        <div className="card"><h3>LP fees</h3><p style={{ fontSize: 22, fontWeight: 700 }}>{fmtWeth(rev.lpClaimable, 4)}</p><p className="small muted">Liquidity-provider fees, claimable</p><button className="btn" disabled={busy || rev.lpClaimable <= 0} onClick={() => claim("lp")}>Claim (DEMO)</button></div>
      </div>
      {msg && <div className="notice notice-green">{msg}</div>}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Claim history (DEMO)</h3>
        <p>Total claimed to date: <strong>{fmtWeth(rev.claimedTotal, 4)}</strong>. Gross volume is not revenue — only verified claims count.</p>
        <p className="small muted">Live claims require the connected wallet to be the entitled recipient and reconcile the receipt, events and actual balance change before marking paid. See <Link href="/activity">Activity</Link> for the journal.</p>
      </div>
    </>
  );
}
