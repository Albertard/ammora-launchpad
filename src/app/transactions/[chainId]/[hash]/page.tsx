import Link from "next/link";
import { notFound } from "next/navigation";
import { loadDb } from "@/lib/store";
import { CHAIN } from "@/lib/config";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Transaction({ params }: { params: Promise<{ chainId: string; hash: string }> }) {
  const { chainId, hash } = await params;
  if (chainId !== String(CHAIN.id)) notFound();
  const db = loadDb();
  const entry = db.journal.find((j) => j.hash === decodeURIComponent(hash));
  const h = decodeURIComponent(hash);
  const isDemo = h.startsWith("0xdemo");
  return (
    <>
      <h1>Transaction receipt <span className="badge badge-demo">DEMO</span></h1>
      {!entry ? (
        <div className="card">
          <p><strong>Receipt not found locally.</strong> Hash <span className="mono">{h}</span> has no journal entry in this DEMO build.</p>
          <p className="muted">If this hash came from a live transaction, open it on the explorer — do not infer a new send from an unknown outcome. Never re-submit an uncertain transaction without reconciling its receipt, nonce and canonical block first.</p>
          {!isDemo && <p><a href={`${CHAIN.explorerUrl}/tx/${h}`} target="_blank" rel="noreferrer">Open on GIWA Sepolia explorer</a></p>}
        </div>
      ) : (
        <div className="card">
          <dl className="kv">
            <dt>Event</dt><dd>{entry.label}</dd>
            <dt>Hash</dt><dd className="mono">{entry.hash}</dd>
            <dt>Status</dt><dd>{entry.status}</dd>
            <dt>Recorded</dt><dd>{timeAgo(entry.at)} ({entry.at})</dd>
            <dt>Confirmations</dt><dd>DEMO ledger — no chain confirmations</dd>
          </dl>
          <p className="small muted">DEMO receipt: parsed events, received quantities and explorer links are shown from the live chain in production. This entry exists only in the local journal.</p>
          <p><Link href="/activity">Back to Activity</Link></p>
        </div>
      )}
    </>
  );
}
