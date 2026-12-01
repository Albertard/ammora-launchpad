import Link from "next/link";
import { notFound } from "next/navigation";
import { loadDb } from "@/lib/store";
import { TokenCard } from "@/components/TokenCard";
import { CHAIN } from "@/lib/config";
import { shortAddr } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Profile({ params }: { params: Promise<{ chainId: string; address: string }> }) {
  const { chainId, address } = await params;
  if (chainId !== String(CHAIN.id)) notFound();
  const db = loadDb();
  const addr = decodeURIComponent(address).toLowerCase();
  const created = db.tokens.filter((t) => t.creator.toLowerCase() === addr);
  const name = created[0]?.creatorName || shortAddr(address);
  return (
    <>
      <h1>Creator profile: {name}</h1>
      <p className="muted"><span className="mono">{address}</span> · {CHAIN.name} ({CHAIN.id}) · Public profile — no private drafts, preferences or admin data are shown here.</p>
      <h2>Created launches ({created.length})</h2>
      {created.length === 0 ? (
        <div className="card"><p>This address has no launches in the DEMO dataset.</p></div>
      ) : (
        <div className="grid grid-3">
          {created.map((t) => <TokenCard key={t.id} token={{ ...t, quoteReserveRaw: BigInt(t.quoteReserveRaw), totalSupplyRaw: BigInt(t.totalSupplyRaw) }} />)}
        </div>
      )}
      <h2>Public chain activity (DEMO)</h2>
      <div className="card">
        {db.journal.filter((j) => j.label.toLowerCase().includes(name.toLowerCase())).length === 0
          ? <p className="muted">No indexed activity for this address in DEMO.</p>
          : db.journal.filter((j) => j.label.toLowerCase().includes(name.toLowerCase())).map((j) => (
            <p key={j.id}>{j.label} — <Link href={`/transactions/${CHAIN.id}/${j.hash}`} className="mono">{j.hash.slice(0, 18)}…</Link> · {j.status}</p>
          ))}
      </div>
    </>
  );
}
