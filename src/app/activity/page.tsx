import Link from "next/link";
import { loadDb } from "@/lib/store";
import { timeAgo } from "@/lib/format";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Activity({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const sp = await searchParams;
  const kind = sp.kind || "";
  const db = loadDb();
  const items = kind ? db.journal.filter((j) => j.kind === kind) : db.journal;
  return (
    <>
      <h1>Activity and updates <span className="badge badge-demo">DEMO</span></h1>
      <p className="muted">Your trades, launches, claims and pending actions from the local journal and indexed DEMO events. Historical coverage is local-only; no email or push service is implied.</p>
      <div className="tabs">
        <Link href="/activity" className={!kind ? "active" : ""}>All</Link>
        <Link href="/activity?kind=trade" className={kind === "trade" ? "active" : ""}>Trades</Link>
        <Link href="/activity?kind=create" className={kind === "create" ? "active" : ""}>Launches</Link>
        <Link href="/activity?kind=claim" className={kind === "claim" ? "active" : ""}>Claims</Link>
      </div>
      {items.length === 0 ? <div className="card"><p>No activity in this filter.</p></div> : (
        <div className="card">
          <table>
            <thead><tr><th>Event</th><th>Type</th><th>Receipt</th><th>Status</th><th>When</th></tr></thead>
            <tbody>{items.map((j) => (
              <tr key={j.id}>
                <td>{j.label}</td><td>{j.kind}</td>
                <td><Link href={`/transactions/${CHAIN.id}/${j.hash}`} className="mono">{j.hash.slice(0, 14)}…</Link></td>
                <td>{j.status}</td><td>{timeAgo(j.at)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <h2>Recent DEMO trades</h2>
      <div className="card">
        <table>
          <thead><tr><th>Token</th><th>Side</th><th className="num">WETH</th><th className="num">Tokens</th><th>Maker</th></tr></thead>
          <tbody>{db.trades.slice(0, 15).map((t) => {
            const tok = db.tokens.find((x) => x.id === t.tokenId);
            return (<tr key={t.id}><td>{tok ? <Link href={`/launch/${CHAIN.id}/${tok.address}`}>{tok.symbol}</Link> : t.tokenId}</td><td className={t.side === "buy" ? "up" : "down"}>{t.side}</td><td className="num">{t.amountWeth}</td><td className="num">{t.amountTokens.toLocaleString()}</td><td className="mono">{t.maker}</td></tr>);
          })}</tbody>
        </table>
      </div>
    </>
  );
}
