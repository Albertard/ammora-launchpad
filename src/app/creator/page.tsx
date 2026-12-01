import Link from "next/link";
import { loadDb } from "@/lib/store";
import { TokenCard } from "@/components/TokenCard";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Creator() {
  const db = loadDb();
  const mine = db.tokens.filter((t) => t.creatorName === "demo-creator-1" || t.creatorName === "demo-you");
  const toTok = (t: (typeof db.tokens)[number]) => ({ ...t, quoteReserveRaw: BigInt(t.quoteReserveRaw), totalSupplyRaw: BigInt(t.totalSupplyRaw) });
  return (
    <>
      <h1>My launches <span className="badge badge-demo">DEMO</span></h1>
      <p className="muted">Owned launches, drafts and setup issues for the DEMO creator identity. Received fees are shown separately from market value on each launch manager.</p>
      <p><Link href="/create" className="btn">Create a launch</Link></p>
      <h2>Drafts ({db.drafts.length})</h2>
      {db.drafts.length === 0 ? <div className="card"><p className="muted">No saved drafts. Drafts from the Create wizard appear here and survive reload/restart.</p></div> : (
        <div className="card">{db.drafts.map((d) => (
          <p key={d.id}><strong>{d.name} ({d.symbol})</strong> — Config #{d.configId} · first buy {d.firstBuyWeth} WETH · updated {new Date(d.updatedAt).toLocaleString()} · <Link href="/create">Resume in wizard</Link></p>
        ))}</div>
      )}
      <h2>Launches ({mine.length})</h2>
      {mine.length === 0 ? <div className="card"><p>No launches yet for this DEMO identity.</p></div> : (
        <div className="grid grid-3">{mine.map((t) => <TokenCard key={t.id} token={toTok(t)} />)}</div>
      )}
      <p className="small muted">Per-launch management (economics, recipients, graduation recovery, releases) lives on each launch&apos;s manager page.</p>
    </>
  );
}
