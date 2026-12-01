import Link from "next/link";
import { loadDb } from "@/lib/store";
import { fmtNum, fmtWeth } from "@/lib/format";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Liquidity() {
  const db = loadDb();
  const graduated = db.tokens.filter((t) => t.phase === "graduated");
  return (
    <>
      <h1>Liquidity <span className="badge badge-demo">DEMO</span></h1>
      <p className="muted">Available pools and account positions. ARL (concentrated) and ALMM (stablecoin) position management is deployment-gated: only pools that exist on the selected deployment are offered.</p>
      <h2>Graduated pools ({graduated.length})</h2>
      {graduated.length === 0 ? <div className="card"><p>No graduated pools yet in DEMO.</p></div> : (
        <div className="card">
          <table>
            <thead><tr><th>Pool</th><th>Model</th><th className="num">TVL (WETH)</th><th className="num">24h vol</th><th></th></tr></thead>
            <tbody>{graduated.map((t) => (
              <tr key={t.id}>
                <td><Link href={`/launch/${CHAIN.id}/${t.address}`} style={{ color: "var(--text)", fontWeight: 600 }}>{t.name} / WETH</Link></td>
                <td>ARL concentrated</td>
                <td className="num">{fmtWeth(t.marketCapWeth * 0.6, 0)}</td>
                <td className="num">{fmtWeth(t.volume24hWeth, 1)}</td>
                <td><Link href={`/liquidity/${CHAIN.id}/arl/${t.id}-pos-1`}>Manage position</Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>My positions (DEMO)</h3>
        <p className="muted">No LP positions in the DEMO dataset. Deposit, add, remove and fee-claim actions appear on each position page once a position exists; advanced actions are offered only when the pool model supports them.</p>
      </div>
    </>
  );
}
