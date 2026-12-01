"use client";
import Link from "next/link";
import { graduationProgress } from "@/lib/curve";
import { fmtNum, fmtPct, fmtWeth } from "@/lib/format";
import type { DemoToken } from "@/lib/demo-data";

export function TokenAvatar({ token, size = 40 }: { token: { image: string; color: string; name: string }; size?: number }) {
  return (
    <span className="avatar" style={{ background: token.color, width: size, height: size, fontSize: size * 0.45 }} aria-label={token.name}>
      {token.image}
    </span>
  );
}

export function PhaseBadge({ phase }: { phase: string }) {
  if (phase === "graduated") return <span className="badge badge-green">Graduated</span>;
  if (phase === "near-graduation") return <span className="badge badge-violet">Near graduation</span>;
  return <span className="badge">On curve</span>;
}

export function PhaseProgress({ quoteReserveRaw }: { quoteReserveRaw: bigint }) {
  const p = graduationProgress(quoteReserveRaw);
  return (
    <div>
      <div className="small" style={{ display: "flex", justifyContent: "space-between" }}>
        <span>Graduation progress: <strong>{fmtWeth(p.currentWeth, 2)}</strong> / {fmtWeth(p.targetWeth, 1)} net quote reserve</span>
        <span>{p.pct.toFixed(1)}%</span>
      </div>
      <div className="progress" role="progressbar" aria-valuenow={Math.round(p.pct)} aria-valuemin={0} aria-valuemax={100}>
        <div style={{ width: `${p.pct}%` }} />
      </div>
      <div className="small muted">{p.ready ? "Ready to migrate — graduation is a separate, reconciled step." : `${fmtWeth(p.remainingWeth, 2)} remaining to the 6.5 WETH target.`}</div>
    </div>
  );
}

export function TokenCard({ token }: { token: DemoToken }) {
  const p = graduationProgress(token.quoteReserveRaw);
  return (
    <div className="card" style={{ marginBottom: 0 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <TokenAvatar token={token} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <Link href={`/launch/${91342}/${token.address}`} style={{ fontWeight: 700, color: "var(--text)", fontSize: 16 }}>{token.name} <span className="muted">({token.symbol})</span></Link>
          <div className="small muted">{token.creatorName} · {fmtNum(token.holders)} holders</div>
        </div>
        <PhaseBadge phase={token.phase} />
      </div>
      <dl className="kv" style={{ marginTop: 12 }}>
        <dt>Price</dt><dd>{token.priceWeth.toExponential(2)} WETH</dd>
        <dt>Market cap</dt><dd>{fmtWeth(token.marketCapWeth, 0)}</dd>
        <dt>24h change</dt><dd className={token.change24hPct >= 0 ? "up" : "down"}>{fmtPct(token.change24hPct)}</dd>
        <dt>24h volume</dt><dd>{fmtWeth(token.volume24hWeth, 1)}</dd>
      </dl>
      <PhaseProgress quoteReserveRaw={token.quoteReserveRaw} />
      <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
        <Link href={`/launch/${91342}/${token.address}`} className="btn" style={{ padding: "7px 14px" }}>Trade</Link>
        <WatchButton tokenId={token.id} />
      </div>
    </div>
  );
}

export function WatchButton({ tokenId }: { tokenId: string }) {
  return (
    <button
      className="btn btn-secondary"
      style={{ padding: "7px 14px" }}
      onClick={() => {
        try {
          const raw = localStorage.getItem("ammora-watchlist") || "[]";
          const list: string[] = JSON.parse(raw);
          const next = list.includes(tokenId) ? list.filter((x) => x !== tokenId) : [...list, tokenId];
          localStorage.setItem("ammora-watchlist", JSON.stringify(next));
          window.dispatchEvent(new Event("ammora-watchlist-changed"));
        } catch { /* ignore */ }
      }}
    >
      Watch
    </button>
  );
}

export function TokenRow({ token, rank }: { token: DemoToken; rank: number }) {
  return (
    <tr>
      <td>{rank}</td>
      <td>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <TokenAvatar token={token} size={28} />
          <Link href={`/launch/${91342}/${token.address}`} style={{ color: "var(--text)", fontWeight: 600 }}>{token.name} <span className="muted">({token.symbol})</span></Link>
        </div>
      </td>
      <td className="num">{token.priceWeth.toExponential(2)}</td>
      <td className="num">{fmtWeth(token.marketCapWeth, 0)}</td>
      <td className={`num ${token.change24hPct >= 0 ? "up" : "down"}`}>{fmtPct(token.change24hPct)}</td>
      <td className="num">{fmtWeth(token.volume24hWeth, 1)}</td>
      <td className="num">{fmtNum(token.holders)}</td>
      <td className="num">{graduationProgress(token.quoteReserveRaw).pct.toFixed(0)}%</td>
      <td><PhaseBadge phase={token.phase} /></td>
    </tr>
  );
}
