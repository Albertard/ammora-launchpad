import Link from "next/link";
import { notFound } from "next/navigation";
import { loadDb, getToken } from "@/lib/store";
import { TokenAvatar, PhaseBadge, PhaseProgress } from "@/components/TokenCard";
import { fmtNum, fmtWeth } from "@/lib/format";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function CreatorLaunch({ params, searchParams }: { params: Promise<{ chainId: string; token: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { chainId, token: tokenParam } = await params;
  const sp = await searchParams;
  const tab = ["overview", "fees", "releases", "recovery"].includes(sp.tab || "") ? sp.tab! : "overview";
  if (chainId !== String(CHAIN.id)) notFound();
  const db = loadDb();
  const token = getToken(db, decodeURIComponent(tokenParam));
  if (!token) notFound();
  const locks = db.vestingLocks.filter((l) => l.tokenId === token.id);
  return (
    <>
      <p className="small"><Link href="/creator">← My launches</Link></p>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <TokenAvatar token={token} size={48} />
        <div><h1 style={{ margin: 0 }}>Manage: {token.name} ({token.symbol}) <PhaseBadge phase={token.phase} /></h1>
        <p className="small muted" style={{ margin: 0 }}><span className="mono">{token.address}</span> · {CHAIN.name} ({CHAIN.id})</p></div>
      </div>
      <div className="tabs">
        {(["overview", "fees", "releases", "recovery"] as const).map((t) => (
          <Link key={t} href={`/creator/${CHAIN.id}/${token.address}?tab=${t}`} className={tab === t ? "active" : ""}>{t[0].toUpperCase() + t.slice(1)}</Link>
        ))}
      </div>
      {tab === "overview" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Overview</h3>
          <dl className="kv">
            <dt>Config</dt><dd>{token.configLabel} (id {token.configId})</dd>
            <dt>Price</dt><dd>{token.priceWeth.toExponential(2)} WETH</dd>
            <dt>Market cap</dt><dd>{fmtWeth(token.marketCapWeth, 0)}</dd>
            <dt>Holders</dt><dd>{fmtNum(token.holders)}</dd>
            <dt>Creator</dt><dd>{token.creatorName} (<Link href={`/profile/${CHAIN.id}/${token.creator}`}>profile</Link>)</dd>
          </dl>
          <PhaseProgress quoteReserveRaw={token.quoteReserveRaw} />
          <p style={{ marginTop: 12 }}><Link href={`/launch/${CHAIN.id}/${token.address}`} className="btn">Open public token page</Link></p>
        </div>
      )}
      {tab === "fees" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Fees &amp; recipients</h3>
          <p>Fee split for this launch (reviewed policy): creator 2% of launch allocation; trading fees accrue to the FeeVault and are claimed on the <Link href="/revenue">Revenue</Link> page. Received fees are kept separate from market value.</p>
          <dl className="kv">
            <dt>FeeVault claimable (DEMO, all launches)</dt><dd>{fmtWeth(db.revenue.feeVaultClaimable, 4)}</dd>
            <dt>Partner claimable</dt><dd>{fmtWeth(db.revenue.partnerClaimable, 4)}</dd>
            <dt>Claimed to date</dt><dd>{fmtWeth(db.revenue.claimedTotal, 4)}</dd>
          </dl>
        </div>
      )}
      {tab === "releases" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Allocations &amp; releases</h3>
          <dl className="kv">
            <dt>Sale</dt><dd>{token.allocation.salePct}%</dd>
            <dt>Locked</dt><dd>{token.allocation.lockedPct}%</dd>
            <dt>Migration</dt><dd>{token.allocation.migrationPct}%</dd>
            <dt>Creator</dt><dd>{token.allocation.creatorPct}%</dd>
          </dl>
          {locks.length === 0 ? <p className="muted">No vesting locks for this launch in DEMO.</p> : locks.map((l) => (
            <p key={l.id}><Link href={`/vesting/${CHAIN.id}/${l.id}`}>{l.id}</Link> — {fmtNum(l.amount)} {token.symbol}, claimed {fmtNum(l.claimed)}.</p>
          ))}
        </div>
      )}
      {tab === "recovery" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Graduation recovery</h3>
          {token.phase === "graduated"
            ? <p>This token already graduated. Pool links and position management are on the <Link href="/liquidity">Liquidity</Link> page.</p>
            : <p>Curve state is healthy in DEMO. If a launch stalls near graduation (for example a non-graduating Config such as blocked Config #6), this tab shows the incident state and the recovery action — it never retries wallet prompts in a loop. Config #6 is blocked before creation, so no new launch can enter that state from this wizard.</p>}
        </div>
      )}
    </>
  );
}
