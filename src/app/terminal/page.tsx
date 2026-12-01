import Link from "next/link";
import { loadDb } from "@/lib/store";
import { TokenCard } from "@/components/TokenCard";
import { GRADUATION } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Terminal() {
  const db = loadDb();
  const toTok = (t: (typeof db.tokens)[number]) => ({ ...t, quoteReserveRaw: BigInt(t.quoteReserveRaw), totalSupplyRaw: BigInt(t.totalSupplyRaw) });
  const fresh = [...db.tokens].sort((a, b) => a.ageHours - b.ageHours).slice(0, 4);
  const near = db.tokens.filter((t) => t.phase === "near-graduation" || (t.phase === "curve" && Number(BigInt(t.quoteReserveRaw)) / 1e18 >= 3)).sort((a, b) => Number(BigInt(b.quoteReserveRaw)) - Number(BigInt(a.quoteReserveRaw))).slice(0, 4);
  const graduated = db.tokens.filter((t) => t.phase === "graduated");
  return (
    <>
      <h1>Launch terminal</h1>
      <p className="muted">Three columns sharing the same verified identities and data as Discover. Graduation threshold: {GRADUATION.targetHuman} WETH net quote reserve.</p>
      <div className="grid grid-3" style={{ alignItems: "start" }}>
        <section>
          <h2>New</h2>
          <div className="grid">{fresh.map((t) => <TokenCard key={t.id} token={toTok(t)} />)}</div>
        </section>
        <section>
          <h2>Near graduation</h2>
          {near.length === 0 ? <div className="card"><p className="muted">No tokens near graduation right now.</p></div> : <div className="grid">{near.map((t) => <TokenCard key={t.id} token={toTok(t)} />)}</div>}
        </section>
        <section>
          <h2>Graduated</h2>
          {graduated.length === 0 ? <div className="card"><p className="muted">No graduated tokens yet.</p></div> : <div className="grid">{graduated.map((t) => <TokenCard key={t.id} token={toTok(t)} />)}</div>}
        </section>
      </div>
      <p className="small muted">Columns pause/refresh together; every card links to its token detail. <Link href="/">Back to Discover</Link></p>
    </>
  );
}
