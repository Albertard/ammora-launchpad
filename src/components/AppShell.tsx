"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BRAND, CHAIN, MODE, PREVIEW_SCENARIOS, type PreviewScenario } from "@/lib/config";

const NAV: { href: string; label: string }[] = [
  { href: "/", label: "Discover" },
  { href: "/terminal", label: "Terminal" },
  { href: "/creator", label: "Creator" },
  { href: "/rewards", label: "Points/rewards" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/liquidity", label: "Liquidity" },
  { href: "/earn", label: "Earn" },
  { href: "/activity", label: "Activity" },
  { href: "/help", label: "Help" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [scenario, setScenario] = useState<PreviewScenario>("visitor");
  const [wallet, setWallet] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const s = localStorage.getItem("ammora-demo-scenario");
      if (s) setScenario(s as PreviewScenario);
    } catch { /* ignore */ }
  }, []);

  const pickScenario = (s: PreviewScenario) => {
    setScenario(s);
    try { localStorage.setItem("ammora-demo-scenario", s); } catch { /* ignore */ }
  };

  const connectWallet = async () => {
    setWalletError(null);
    const eth = (window as unknown as { ethereum?: { request: (a: { method: string; params?: unknown[] }) => Promise<unknown> } }).ethereum;
    if (!eth) {
      setWalletError("No injected wallet found in this browser. Install MetaMask or open this page in a wallet browser, or keep using DEMO mode.");
      return;
    }
    try {
      const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
      if (accounts?.[0]) {
        const chainId = (await eth.request({ method: "eth_chainId" })) as string;
        if (parseInt(chainId, 16) !== CHAIN.id) {
          setWalletError(`Wallet is on chain ${parseInt(chainId, 16)}. Switch to ${CHAIN.name} (${CHAIN.id}) to use live features.`);
        }
        setWallet(accounts[0]);
      }
    } catch (e) {
      setWalletError(`Connection rejected or failed: ${(e as Error).message}`);
    }
  };

  return (
    <>
      <header style={{ background: "#fff", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "10px 16px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <Link href="/" style={{ fontWeight: 800, fontSize: 18, color: "var(--text)" }}>{BRAND.name}</Link>
          <span className="badge badge-demo">DEMO · {CHAIN.name} {CHAIN.id}</span>
          <nav style={{ display: "flex", gap: 4, flexWrap: "wrap", flex: 1 }}>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} style={{ padding: "6px 10px", borderRadius: 8, color: pathname === n.href ? "var(--accent)" : "var(--text)", fontWeight: pathname === n.href ? 700 : 400, background: pathname === n.href ? "var(--accent-soft)" : "transparent" }}>{n.label}</Link>
            ))}
          </nav>
          <Link href="/create" className="btn" style={{ padding: "7px 14px" }}>Create</Link>
          {wallet ? (
            <span className="badge badge-green" title={wallet}>Connected: {wallet.slice(0, 6)}…{wallet.slice(-4)}</span>
          ) : (
            <button className="btn btn-secondary" onClick={connectWallet}>Connect wallet</button>
          )}
        </div>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 16px 10px", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className="small muted">Preview scenario (DEMO only, no wallet, no live receipts):</span>
          {PREVIEW_SCENARIOS.map((s) => (
            <button key={s.id} onClick={() => pickScenario(s.id)} className={scenario === s.id ? "btn" : "btn btn-secondary"} style={{ padding: "4px 10px", fontSize: 13 }} title={s.hint}>{s.label}</button>
          ))}
          <span className="small muted">Scenario: <strong>{scenario}</strong> · Mode: <strong>{MODE.current}</strong> · Live trades disabled until a wallet is connected and an operator policy is reviewed.</span>
        </div>
        {walletError && <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 16px 10px" }}><div className="notice notice-red" style={{ marginBottom: 0 }}>{walletError}</div></div>}
      </header>
      <main className="container" style={{ paddingTop: 20 }}>{children}</main>
      <footer style={{ borderTop: "1px solid var(--border)", padding: "16px", textAlign: "center" }} className="small muted">
        {BRAND.name} · DEMO build · {CHAIN.name} ({CHAIN.id}) · SDK 0.3.9 · <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/operator">Operator</Link>
      </footer>
    </>
  );
}
