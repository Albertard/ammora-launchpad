import Link from "next/link";
import { loadDb } from "@/lib/store";
import { TokenCard, TokenRow } from "@/components/TokenCard";

export const dynamic = "force-dynamic";

export default async function Launches({ searchParams }: { searchParams: Promise<{ q?: string; tab?: string; view?: string }> }) {
  const sp = await searchParams;
  const tab = ["new", "trending", "near", "graduated"].includes(sp.tab || "") ? sp.tab! : "new";
  const q = sp.q || "";
  const view = sp.view === "grid" ? "grid" : "table";
  const db = loadDb();
  let list = [...db.tokens];
  if (q) { const s = q.toLowerCase(); list = list.filter((t) => t.name.toLowerCase().includes(s) || t.symbol.toLowerCase().includes(s) || t.address.toLowerCase().includes(s)); }
  if (tab === "new") list.sort((a, b) => a.ageHours - b.ageHours);
  if (tab === "trending") list.sort((a, b) => b.volume24hWeth - a.volume24hWeth);
  if (tab === "near") list = list.filter((t) => t.phase === "near-graduation" || (t.phase === "curve" && Number(BigInt(t.quoteReserveRaw)) / 1e18 >= 3));
  if (tab === "graduated") list = list.filter((t) => t.phase === "graduated");
  const toTok = (t: (typeof list)[number]) => ({ ...t, quoteReserveRaw: BigInt(t.quoteReserveRaw), totalSupplyRaw: BigInt(t.totalSupplyRaw) });
  return (
    <>
      <h1>Explore launches</h1>
      <p className="muted">The same DEMO dataset as Discover, with URL-preserved search, tabs and view state. Every row opens its own token detail.</p>
      <form method="get" style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input type="search" name="q" defaultValue={q} placeholder="Search name, symbol or address…" aria-label="Search tokens" />
        <input type="hidden" name="tab" value={tab} /><input type="hidden" name="view" value={view} />
        <button className="btn btn-secondary" type="submit">Search</button>
        {q && <Link href={`/launches?tab=${tab}&view=${view}`} className="btn btn-secondary">Reset</Link>}
      </form>
      <div className="tabs">
        {(["new", "trending", "near", "graduated"] as const).map((t) => (
          <Link key={t} href={`/launches?tab=${t}&view=${view}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={tab === t ? "active" : ""}>{t === "near" ? "Near graduation" : t[0].toUpperCase() + t.slice(1)}</Link>
        ))}
        <span style={{ flex: 1 }} />
        <Link href={`/launches?tab=${tab}&view=table${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={view === "table" ? "active" : ""}>Table</Link>
        <Link href={`/launches?tab=${tab}&view=grid${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={view === "grid" ? "active" : ""}>Grid</Link>
      </div>
      {list.length === 0 ? <div className="card"><p>No tokens match. <Link href="/launches">Reset filters</Link></p></div> : view === "grid" ? (
        <div className="grid grid-3">{list.map((t) => <TokenCard key={t.id} token={toTok(t)} />)}</div>
      ) : (
        <div className="card" style={{ overflowX: "auto" }}>
          <table>
            <thead><tr><th>#</th><th>Token</th><th className="num">Price (WETH)</th><th className="num">Market cap</th><th className="num">24h %</th><th className="num">24h vol</th><th className="num">Holders</th><th className="num">Grad.</th><th>Phase</th></tr></thead>
            <tbody>{list.map((t, i) => <TokenRow key={t.id} rank={i + 1} token={toTok(t)} />)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
