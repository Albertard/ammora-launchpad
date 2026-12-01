import Link from "next/link";
import { loadDb } from "@/lib/store";
import { fmtNum } from "@/lib/format";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Vesting() {
  const db = loadDb();
  return (
    <>
      <h1>Token releases <span className="badge badge-demo">DEMO</span></h1>
      <p className="muted">Received and created locks, next release, claimable and remaining amounts. Live claims verify the recipient on-chain before paying.</p>
      <div className="card">
        <table>
          <thead><tr><th>Lock</th><th>Token</th><th className="num">Amount</th><th className="num">Claimed</th><th className="num">Claimable now</th><th>Cliff / Duration</th><th></th></tr></thead>
          <tbody>{db.vestingLocks.map((l) => {
            const t = db.tokens.find((x) => x.id === l.tokenId);
            const elapsed = Math.max(0, l.startAgoDays - l.cliffDays);
            const vestedPct = Math.min(1, elapsed / Math.max(1, l.durationDays - l.cliffDays));
            const claimable = Math.max(0, Math.floor(l.amount * vestedPct) - l.claimed);
            return (
              <tr key={l.id}>
                <td className="mono">{l.id}</td>
                <td>{t ? `${t.name} (${t.symbol})` : l.tokenId}</td>
                <td className="num">{fmtNum(l.amount)}</td>
                <td className="num">{fmtNum(l.claimed)}</td>
                <td className="num">{fmtNum(claimable)}</td>
                <td>{l.cliffDays}d / {l.durationDays}d</td>
                <td><Link href={`/vesting/${CHAIN.id}/${l.id}`}>Open</Link></td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Create a standalone lock (DEMO)</h3>
        <p className="muted">Standalone lock creation is a live-mode, wallet-signed flow (approval + create). In DEMO it is shown as unavailable with its reason — the screen is not removed. Configure a wallet and the TokenLock deployment (factory in the SDK catalog) to enable it.</p>
      </div>
    </>
  );
}
