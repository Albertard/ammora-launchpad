import Link from "next/link";
import { loadDb } from "@/lib/store";
import { fmtNum, fmtWeth } from "@/lib/format";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Portfolio() {
  const db = loadDb();
  const rows = db.holdings.map((h) => {
    const t = db.tokens.find((x) => x.id === h.tokenId);
    const value = t ? (h.tokens / 1e9) * t.priceWeth * 1e9 : 0; // tokens * price (price is per whole token in WETH)
    const pnl = value - h.costWeth;
    return { ...h, token: t, value, pnl };
  });
  const total = rows.reduce((s, r) => s + r.value, 0);
  const totalCost = rows.reduce((s, r) => s + r.costWeth, 0);
  return (
    <>
      <h1>My portfolio <span className="badge badge-demo">DEMO</span></h1>
      <p className="muted">DEMO holdings from the local ledger. Connect a wallet to see live holdings; P&amp;L is shown only with a reconciled cost basis (DEMO cost basis is recorded at trade time).</p>
      <div className="card">
        <div className="grid grid-3" style={{ textAlign: "center" }}>
          <div><div className="small muted">Total value (DEMO)</div><strong style={{ fontSize: 22 }}>{fmtWeth(total, 4)}</strong></div>
          <div><div className="small muted">Total cost</div><strong style={{ fontSize: 22 }}>{fmtWeth(totalCost, 4)}</strong></div>
          <div><div className="small muted">P&amp;L</div><strong style={{ fontSize: 22 }} className={total - totalCost >= 0 ? "up" : "down"}>{total - totalCost >= 0 ? "+" : ""}{fmtWeth(total - totalCost, 4)}</strong></div>
        </div>
      </div>
      {rows.length === 0 ? (
        <div className="card"><p>No holdings yet. <Link href="/">Trade a token</Link> to start a DEMO position.</p></div>
      ) : (
        <div className="card">
          <table>
            <thead><tr><th>Token</th><th className="num">Balance</th><th className="num">Value (WETH)</th><th className="num">Cost (WETH)</th><th className="num">P&amp;L</th><th></th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.tokenId}>
                <td>{r.token ? <Link href={`/launch/${CHAIN.id}/${r.token.address}`} style={{ color: "var(--text)", fontWeight: 600 }}>{r.token.name} ({r.token.symbol})</Link> : r.tokenId}</td>
                <td className="num">{fmtNum(r.tokens)}</td>
                <td className="num">{fmtWeth(r.value, 4)}</td>
                <td className="num">{fmtWeth(r.costWeth, 4)}</td>
                <td className={`num ${r.pnl >= 0 ? "up" : "down"}`}>{r.pnl >= 0 ? "+" : ""}{fmtWeth(r.pnl, 4)}</td>
                <td>{r.token && <Link href={`/launch/${CHAIN.id}/${r.token.address}`}>Trade</Link>}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>LP positions &amp; claimable fees (DEMO)</h3>
        <p className="muted">No LP positions in the DEMO dataset. Graduated-pool positions appear here after migration. Claimable revenue lives on the <Link href="/revenue">Revenue</Link> page.</p>
      </div>
    </>
  );
}
