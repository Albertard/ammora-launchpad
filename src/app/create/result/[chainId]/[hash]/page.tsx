import Link from "next/link";
import { notFound } from "next/navigation";
import { loadDb } from "@/lib/store";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function CreateResult({ params }: { params: Promise<{ chainId: string; hash: string }> }) {
  const { chainId, hash } = await params;
  if (chainId !== String(CHAIN.id)) notFound();
  const db = loadDb();
  const entry = db.journal.find((j) => j.hash === decodeURIComponent(hash));
  const token = entry ? db.tokens.find((t) => entry.label.includes(`(${t.symbol})`)) : undefined;
  return (
    <>
      <h1>Creation result <span className="badge badge-demo">DEMO</span></h1>
      {!entry ? (
        <div className="card">
          <p><strong>Status: not found / pending.</strong> No local journal entry matches hash <span className="mono">{decodeURIComponent(hash)}</span>.</p>
          <p className="muted">If you just created a launch, the local indexer may still be reconciling — reload this page. If the hash is unknown, no token was created from it; do not retry blindly — check <Link href="/activity">Activity</Link> first.</p>
        </div>
      ) : (
        <div className="card">
          <p><span className="badge badge-green">Verified (DEMO ledger)</span></p>
          <dl className="kv">
            <dt>Result</dt><dd>{entry.label}</dd>
            <dt>Hash</dt><dd className="mono">{entry.hash}</dd>
            <dt>Status</dt><dd>{entry.status}</dd>
            <dt>Recorded at</dt><dd>{entry.at}</dd>
          </dl>
          {token && (
            <p>
              <Link href={`/launch/${CHAIN.id}/${token.address}`} className="btn">Open token page</Link>{" "}
              <Link href={`/creator/${CHAIN.id}/${token.address}`} className="btn btn-secondary">Manage launch</Link>
            </p>
          )}
          <p className="small muted">DEMO receipt: this launch exists only in the local database. A live launch would show the on-chain receipt, confirmations and explorer link here.</p>
        </div>
      )}
      <p><Link href="/create">Create another</Link> · <Link href="/creator">My launches</Link></p>
    </>
  );
}
