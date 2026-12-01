"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

interface Tok { id: string; address: string; name: string; symbol: string }

export default function WatchlistPage() {
  const [ids, setIds] = useState<string[]>([]);
  const [tokens, setTokens] = useState<Tok[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = () => {
    try {
      const raw = localStorage.getItem("ammora-watchlist") || "[]";
      const list: string[] = JSON.parse(raw);
      setIds(list);
      fetch("/api/tokens").then((r) => r.json()).then((j) => {
        setTokens((j.tokens || []).filter((t: Tok) => list.includes(t.id)));
        setLoaded(true);
      });
    } catch { setLoaded(true); }
  };
  useEffect(() => {
    load();
    window.addEventListener("ammora-watchlist-changed", load);
    return () => window.removeEventListener("ammora-watchlist-changed", load);
  }, []);

  const remove = (id: string) => {
    const next = ids.filter((x) => x !== id);
    localStorage.setItem("ammora-watchlist", JSON.stringify(next));
    load();
  };

  return (
    <>
      <h1>Watchlist</h1>
      <p className="muted">Saved tokens, stored in this browser (localStorage) by chain and token. No account sync in DEMO.</p>
      {!loaded ? <p>Loading…</p> : tokens.length === 0 ? (
        <div className="card"><p>No saved tokens yet. Use the <strong>Watch</strong> button on any token card to save it here.</p><p><Link href="/">Browse Discover</Link></p></div>
      ) : (
        <div className="card">
          <table><thead><tr><th>Token</th><th>Symbol</th><th>Address</th><th></th></tr></thead>
            <tbody>{tokens.map((t) => (
              <tr key={t.id}>
                <td><Link href={`/launch/91342/${t.address}`} style={{ color: "var(--text)", fontWeight: 600 }}>{t.name}</Link></td>
                <td>{t.symbol}</td>
                <td className="mono">{t.address.slice(0, 10)}…{t.address.slice(-4)}</td>
                <td><button className="btn btn-secondary" style={{ padding: "5px 10px" }} onClick={() => remove(t.id)}>Remove</button></td>
              </tr>
            ))}</tbody></table>
        </div>
      )}
    </>
  );
}
