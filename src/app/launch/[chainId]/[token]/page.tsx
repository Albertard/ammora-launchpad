import Link from "next/link";
import { notFound } from "next/navigation";
import { loadDb, getToken } from "@/lib/store";
import { candlesFor, tradesFor, holdersFor } from "@/lib/demo-data";
import { TokenAvatar, PhaseBadge, PhaseProgress } from "@/components/TokenCard";
import ChartPanel from "@/components/ChartPanel";
import TradePanel from "@/components/TradePanel";
import { fmtAge, fmtNum, fmtPct, fmtWeth, shortAddr } from "@/lib/format";
import { CHAIN, GRADUATION } from "@/lib/config";
import { graduationProgress } from "@/lib/curve";

export const dynamic = "force-dynamic";

export default async function TokenDetail({ params, searchParams }: { params: Promise<{ chainId: string; token: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { chainId, token: tokenParam } = await params;
  const sp = await searchParams;
  const tab = ["trades", "holders", "about", "releases"].includes(sp.tab || "") ? sp.tab! : "trades";
  if (chainId !== String(CHAIN.id)) notFound();
  const db = loadDb();
  const token = getToken(db, decodeURIComponent(tokenParam));
  if (!token) notFound();
  const grad = graduationProgress(token.quoteReserveRaw);
  const candles = candlesFor(token.id);
  const trades = tradesFor(token.id);
  const holders = holdersFor(token.id);
  const locks = db.vestingLocks.filter((l) => l.tokenId === token.id);

  return (
    <>
      <p className="small"><Link href="/">← Discover</Link></p>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <TokenAvatar token={token} size={56} />
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: 0 }}>{token.name} <span className="muted">({token.symbol})</span> <PhaseBadge phase={token.phase} /></h1>
          <p className="small muted" style={{ margin: 0 }}>
            <span className="mono">{token.address}</span> · {CHAIN.name} ({CHAIN.id}) · Creator: <Link href={`/profile/${CHAIN.id}/${token.creator}`}>{token.creatorName}</Link>
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{token.priceWeth.toExponential(2)} WETH</div>
          <div className={token.change24hPct >= 0 ? "up" : "down"}>{fmtPct(token.change24hPct)} (24h, DEMO)</div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 340px", marginTop: 16, alignItems: "start" }}>
        <div>
          <ChartPanel candles={candles} symbol={token.symbol} />
          <div className="card"><PhaseProgress quoteReserveRaw={token.quoteReserveRaw} />
            <p className="small muted" style={{ marginBottom: 0 }}>Graduation target: {GRADUATION.targetHuman} WETH net quote reserve. Current {fmtWeth(grad.currentWeth, 2)} · remaining {fmtWeth(grad.remainingWeth, 2)}. Reaching the target means ReadyToMigrate; only a completed, reconciled migration creates the graduated pool.</p>
          </div>
          <div className="tabs">
            {(["trades", "holders", "about", "releases"] as const).map((t) => (
              <Link key={t} href={`/launch/${CHAIN.id}/${token.address}?tab=${t}`} className={tab === t ? "active" : ""}>{t === "trades" ? "Activity / Trades" : t[0].toUpperCase() + t.slice(1)}</Link>
            ))}
          </div>
          {tab === "trades" && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Recent trades (DEMO)</h3>
              <table><thead><tr><th>Side</th><th className="num">WETH</th><th className="num">Tokens</th><th>Maker</th><th>When</th></tr></thead>
                <tbody>{trades.map((t) => (<tr key={t.id}><td className={t.side === "buy" ? "up" : "down"}>{t.side}</td><td className="num">{t.amountWeth}</td><td className="num">{fmtNum(t.amountTokens)}</td><td className="mono">{t.maker}</td><td>{t.timeAgoMin}m ago</td></tr>))}</tbody></table>
            </div>
          )}
          {tab === "holders" && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Holders (DEMO) — {fmtNum(token.holders)} total</h3>
              <table><thead><tr><th>Address</th><th className="num">Share</th></tr></thead>
                <tbody>{holders.map((h) => (<tr key={h.address}><td className="mono">{h.address}</td><td className="num">{h.sharePct.toFixed(1)}%</td></tr>))}</tbody></table>
            </div>
          )}
          {tab === "about" && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>About / allocation</h3>
              <p>{token.description}</p>
              <dl className="kv">
                <dt>Sale allocation</dt><dd>{token.allocation.salePct}%</dd>
                <dt>Locked</dt><dd>{token.allocation.lockedPct}%</dd>
                <dt>Migration</dt><dd>{token.allocation.migrationPct}%</dd>
                <dt>Creator</dt><dd>{token.allocation.creatorPct}%</dd>
                <dt>Launch Config</dt><dd>{token.configLabel} (id {token.configId})</dd>
                <dt>Total supply</dt><dd>{fmtNum(Number(token.totalSupplyRaw) / 1e18)} {token.symbol}</dd>
                <dt>Age</dt><dd>{fmtAge(token.ageHours)}</dd>
                {token.website && <><dt>Website</dt><dd><a href={token.website} target="_blank" rel="noreferrer">{token.website}</a></dd></>}
                {token.twitter && <><dt>X / Twitter</dt><dd>{token.twitter}</dd></>}
                {token.telegram && <><dt>Telegram</dt><dd>{token.telegram}</dd></>}
              </dl>
            </div>
          )}
          {tab === "releases" && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Token releases / vesting (DEMO)</h3>
              {locks.length === 0 ? <p className="muted">No vesting locks for this token in the DEMO dataset. <Link href="/vesting">See all releases</Link>.</p> : locks.map((l) => (
                <p key={l.id}><Link href={`/vesting/${CHAIN.id}/${l.id}`}>{l.id}</Link> — {fmtNum(l.amount)} {token.symbol}, claimed {fmtNum(l.claimed)}, cliff {l.cliffDays}d, duration {l.durationDays}d.</p>
              ))}
            </div>
          )}
        </div>
        <div>
          <TradePanel tokenId={token.id} symbol={token.symbol} phase={token.phase} />
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Token facts</h3>
            <dl className="kv">
              <dt>Market cap</dt><dd>{fmtWeth(token.marketCapWeth, 0)}</dd>
              <dt>24h volume</dt><dd>{fmtWeth(token.volume24hWeth, 1)}</dd>
              <dt>Holders</dt><dd>{fmtNum(token.holders)}</dd>
              <dt>Buyers (24h)</dt><dd>{fmtNum(token.buyers24h)}</dd>
              <dt>Age</dt><dd>{fmtAge(token.ageHours)}</dd>
              <dt>Creator</dt><dd><Link href={`/profile/${CHAIN.id}/${token.creator}`}>{shortAddr(token.creator)}</Link></dd>
            </dl>
          </div>
        </div>
      </div>
    </>
  );
}
