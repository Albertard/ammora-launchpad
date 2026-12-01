import Link from "next/link";
import { loadDb } from "@/lib/store";
import { TokenCard, TokenRow } from "@/components/TokenCard";
import { fmtNum, fmtWeth } from "@/lib/format";
import { CHAIN, GRADUATION } from "@/lib/config";

export const dynamic = "force-dynamic";

type Tab = "new" | "trending" | "near" | "graduated";
const TABS: { id: Tab; label: string }[] = [
  { id: "new", label: "New" },
  { id: "trending", label: "Trending" },
  { id: "near", label: "Near graduation" },
  { id: "graduated", label: "Graduated" },
];

function filtered(db: ReturnType<typeof loadDb>, tab: Tab, q: string) {
  let list = [...db.tokens];
  if (q) {
    const s = q.toLowerCase();
    list = list.filter((t) => t.name.toLowerCase().includes(s) || t.symbol.toLowerCase().includes(s) || t.address.toLowerCase().includes(s));
  }
  if (tab === "new") list.sort((a, b) => a.ageHours - b.ageHours);
  if (tab === "trending") list.sort((a, b) => b.volume24hWeth - a.volume24hWeth);
  if (tab === "near") list = list.filter((t) => t.phase === "near-graduation" || (t.phase === "curve" && Number(BigInt(t.quoteReserveRaw)) / 1e18 >= 3)).sort((a, b) => Number(BigInt(b.quoteReserveRaw)) - Number(BigInt(a.quoteReserveRaw)));
  if (tab === "graduated") list = list.filter((t) => t.phase === "graduated");
  return list;
}

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; tab?: string; view?: string }> }) {
  const sp = await searchParams;
  const tab = (TABS.some((t) => t.id === sp.tab) ? sp.tab : "new") as Tab;
  const q = sp.q || "";
  const view = sp.view === "grid" ? "grid" : "table";
  const db = loadDb();
  const list = filtered(db, tab, q);
  const featured = [...db.tokens].sort((a, b) => b.volume24hWeth - a.volume24hWeth).slice(0, 3);
  const totalVol = db.tokens.reduce((s, t) => s + t.volume24hWeth, 0);
  const maxMcap = Math.max(...db.tokens.map((t) => t.marketCapWeth));
  const nearCount = db.tokens.filter((t) => t.phase === "near-graduation").length;

  return (
    <>
      <div className="notice">
        <strong>DEMO launchpad.</strong> All tokens, prices and people on this site are fictional sample data for local review on {CHAIN.name} ({CHAIN.id}). No wallet is connected, no transaction is sent, no real funds move. Graduation target: <strong>{GRADUATION.targetHuman} WETH</strong> net quote reserve. Config #6 is blocked for new launches.
      </div>

      <h1>Discover launches</h1>
      <p className="muted">New tokens on the curve, tokens near graduation, and graduated pools — all on {CHAIN.name}.</p>

      <h2>Featured</h2>
      <div className="grid grid-3">
        {featured.map((t) => <TokenCard key={t.id} token={{ ...t, quoteReserveRaw: BigInt(t.quoteReserveRaw), totalSupplyRaw: BigInt(t.totalSupplyRaw) }} />)}
      </div>

      <div className="card">
        <div className="grid grid-3" style={{ textAlign: "center" }}>
          <div><div className="small muted">Tokens indexed (DEMO)</div><strong style={{ fontSize: 22 }}>{fmtNum(db.tokens.length)}</strong></div>
          <div><div className="small muted">24h volume (DEMO)</div><strong style={{ fontSize: 22 }}>{fmtWeth(totalVol, 1)}</strong></div>
          <div><div className="small muted">Largest market cap · Near graduation</div><strong style={{ fontSize: 22 }}>{fmtWeth(maxMcap, 0)} · {nearCount}</strong></div>
        </div>
        <p className="small muted" style={{ marginBottom: 0 }}>Scoped to this demo&apos;s indexed universe. Figures are fictional sample data, not the whole market.</p>
      </div>

      <form method="get" style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input type="search" name="q" defaultValue={q} placeholder="Search name, symbol or address…" aria-label="Search tokens" />
        <input type="hidden" name="tab" value={tab} />
        <input type="hidden" name="view" value={view} />
        <button className="btn btn-secondary" type="submit">Search</button>
        {q && <Link href={`/?tab=${tab}&view=${view}`} className="btn btn-secondary">Reset</Link>}
      </form>

      <div className="tabs">
        {TABS.map((t) => (
          <Link key={t.id} href={`/?tab=${t.id}&view=${view}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={tab === t.id ? "active" : ""}>{t.label}</Link>
        ))}
        <span style={{ flex: 1 }} />
        <Link href={`/?tab=${tab}&view=table${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={view === "table" ? "active" : ""}>Table</Link>
        <Link href={`/?tab=${tab}&view=grid${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={view === "grid" ? "active" : ""}>Grid</Link>
      </div>

      {list.length === 0 ? (
        <div className="card"><p>No tokens match this filter. <Link href="/">Reset filters</Link></p></div>
      ) : view === "grid" ? (
        <div className="grid grid-3">
          {list.map((t) => <TokenCard key={t.id} token={{ ...t, quoteReserveRaw: BigInt(t.quoteReserveRaw), totalSupplyRaw: BigInt(t.totalSupplyRaw) }} />)}
        </div>
      ) : (
        <div className="card" style={{ overflowX: "auto" }}>
          <table>
            <thead><tr><th>#</th><th>Token</th><th className="num">Price (WETH)</th><th className="num">Market cap</th><th className="num">24h %</th><th className="num">24h vol</th><th className="num">Holders</th><th className="num">Grad.</th><th>Phase</th></tr></thead>
            <tbody>
              {list.map((t, i) => <TokenRow key={t.id} rank={i + 1} token={{ ...t, quoteReserveRaw: BigInt(t.quoteReserveRaw), totalSupplyRaw: BigInt(t.totalSupplyRaw) }} />)}
            </tbody>
          </table>
        </div>
      )}
      <p className="small muted">Data timestamp: local DEMO seed ({db.seededAt}). Missing history is shown as unavailable, never as invented zeros.</p>
    </>
  );
}
