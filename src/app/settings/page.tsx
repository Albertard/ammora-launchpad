"use client";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [slippage, setSlippage] = useState("1");
  const [theme, setTheme] = useState("light");
  const [language, setLanguage] = useState("en");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ammora-settings");
      if (raw) { const s = JSON.parse(raw); setSlippage(s.slippage || "1"); setTheme(s.theme || "light"); setLanguage(s.language || "en"); }
    } catch { /* ignore */ }
  }, []);

  const save = () => {
    localStorage.setItem("ammora-settings", JSON.stringify({ slippage, theme, language }));
    setMsg("Preferences saved locally (browser only).");
  };
  const reset = () => {
    localStorage.removeItem("ammora-settings");
    localStorage.removeItem("ammora-watchlist");
    localStorage.removeItem("ammora-demo-scenario");
    setMsg("Local data reset: preferences, watchlist and preview scenario cleared. DEMO token data is re-seeded from the server on next load.");
  };

  return (
    <>
      <h1>My settings</h1>
      <p className="muted">Local preferences live in this browser. Public profile edits and on-chain immutable policy are separate things — changing a setting here never changes a contract.</p>
      <div className="card">
        <label className="small muted">Default slippage tolerance (%)</label>
        <input type="number" min="0.1" max="50" step="0.1" value={slippage} onChange={(e) => setSlippage(e.target.value)} />
        <div style={{ height: 8 }} />
        <label className="small muted">Theme</label>
        <select value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="light">Light</option>
          <option value="dark">Dark (planned — this DEMO build ships light only)</option>
        </select>
        <div style={{ height: 8 }} />
        <label className="small muted">Language</label>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="en">English</option>
          <option value="id">Bahasa Indonesia (planned)</option>
        </select>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button className="btn" onClick={save}>Save preferences</button>
          <button className="btn btn-danger" onClick={reset}>Reset local data</button>
        </div>
        {msg && <p className="small">{msg}</p>}
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Wallet &amp; network</h3>
        <p className="muted">Network: GIWA Sepolia (91342). Use the Connect wallet button in the header to connect an injected wallet; switch networks from your wallet. A wrong network shows a clear switch action in the header.</p>
      </div>
    </>
  );
}
