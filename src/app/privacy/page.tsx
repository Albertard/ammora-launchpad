export const dynamic = "force-dynamic";

export default function Privacy() {
  return (
    <>
      <h1>Privacy information <span className="badge badge-demo">DRAFT</span></h1>
      <div className="notice">Draft text, not an approved policy. Operational publication needs the owner-supplied policy.</div>
      <div className="card">
        <p><strong>What this DEMO build collects.</strong> Nothing leaves your browser except requests to this same local server: page loads and local API calls (tokens, quotes, demo trades, drafts, uploads).</p>
        <p><strong>Local storage.</strong> Watchlist, preview scenario and settings are stored in your browser&apos;s localStorage. Drafts and demo trades are stored in the server&apos;s local JSON file (data/db.json). Token images you upload are stored under public/uploads on this server.</p>
        <p><strong>Wallets.</strong> Connecting a wallet shares only your public address with this app, and only after you approve the connection in your wallet. No private key or seed phrase is ever requested, stored or transmitted.</p>
        <p><strong>Analytics.</strong> No third-party analytics are configured in this build. If the operator adds analytics, this page must be updated to describe it before publication.</p>
        <p><strong>Retention.</strong> Local demo data persists until the operator resets it (Settings → Reset local data, or deleting data/db.json). Uploaded images persist until deleted from public/uploads.</p>
        <p><strong>Contact.</strong> The owner supplies the real contact channel before publication; none is configured in this draft.</p>
        <p className="muted small">Revision: draft 0.1 — 2026-11-30. Owner approval required before publication.</p>
      </div>
    </>
  );
}
