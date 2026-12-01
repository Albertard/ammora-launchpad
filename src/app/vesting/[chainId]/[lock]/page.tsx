import Link from "next/link";
import { notFound } from "next/navigation";
import { loadDb } from "@/lib/store";
import { fmtNum } from "@/lib/format";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function VestingLock({ params }: { params: Promise<{ chainId: string; lock: string }> }) {
  const { chainId, lock: lockId } = await params;
  if (chainId !== String(CHAIN.id)) notFound();
  const db = loadDb();
  const lock = db.vestingLocks.find((l) => l.id === decodeURIComponent(lockId));
  if (!lock) notFound();
  const token = db.tokens.find((t) => t.id === lock.tokenId);
  const elapsed = Math.max(0, lock.startAgoDays - lock.cliffDays);
  const vestedPct = Math.min(1, elapsed / Math.max(1, lock.durationDays - lock.cliffDays));
  const vested = Math.floor(lock.amount * vestedPct);
  const claimable = Math.max(0, vested - lock.claimed);
  const remaining = lock.amount - lock.claimed;
  return (
    <>
      <p className="small"><Link href="/vesting">← Token releases</Link></p>
      <h1>Release schedule: {lock.id} <span className="badge badge-demo">DEMO</span></h1>
      <div className="card">
        <dl className="kv">
          <dt>Token</dt><dd>{token ? <Link href={`/launch/${CHAIN.id}/${token.address}`}>{token.name} ({token.symbol})</Link> : lock.tokenId}</dd>
          <dt>Recipient</dt><dd className="mono">{lock.recipient} (DEMO identity)</dd>
          <dt>Total amount</dt><dd>{fmtNum(lock.amount)} {token?.symbol || ""}</dd>
          <dt>Vested so far</dt><dd>{fmtNum(vested)} ({(vestedPct * 100).toFixed(1)}%)</dd>
          <dt>Claimed</dt><dd>{fmtNum(lock.claimed)}</dd>
          <dt>Claimable now</dt><dd><strong>{fmtNum(claimable)}</strong></dd>
          <dt>Remaining</dt><dd>{fmtNum(remaining)}</dd>
          <dt>Cliff</dt><dd>{lock.cliffDays} days</dd>
          <dt>Duration</dt><dd>{lock.durationDays} days</dd>
          <dt>Started</dt><dd>{lock.startAgoDays} days ago</dd>
          <dt>Lock address</dt><dd className="mono">0xdemo-lock-{lock.id} (DEMO — a live lock shows its real TokenLock address)</dd>
        </dl>
        <p className="small muted">This lock is non-revocable once funded. A live claim checks that the connected wallet is the eligible recipient and verifies the actual received amount; a wrong-role wallet sees an explicit &ldquo;not eligible&rdquo; state, not a silent failure.</p>
        <button className="btn" disabled title="Live claim requires a connected eligible wallet">Claim {fmtNum(claimable)} (DEMO — disabled)</button>
      </div>
    </>
  );
}
