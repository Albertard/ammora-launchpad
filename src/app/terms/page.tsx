export const dynamic = "force-dynamic";

export default function Terms() {
  return (
    <>
      <h1>Service terms <span className="badge badge-demo">DRAFT</span></h1>
      <div className="notice">This is draft text, marked as a draft, and is not represented as approved terms. Operational publication needs the owner-supplied policy.</div>
      <div className="card">
        <p><strong>1. What this service is.</strong> A demonstration launchpad on the GIWA Sepolia testnet (chain 91342). Tokens, prices, trades and rewards shown in DEMO mode are fictional sample data.</p>
        <p><strong>2. No financial advice.</strong> Nothing on this site is investment advice. Testnet assets have no monetary value.</p>
        <p><strong>3. Your wallet, your responsibility.</strong> You control your own wallet and keys. This service never asks for a seed phrase or private key. Transactions you sign are your own.</p>
        <p><strong>4. Graduation.</strong> Reaching a 6.5 WETH net quote reserve means a token is ready to migrate; migration is a separate step and is not guaranteed.</p>
        <p><strong>5. Availability.</strong> This demo may change or stop at any time without notice.</p>
        <p><strong>6. Contact.</strong> The owner supplies the real contact channel before publication; none is configured in this draft.</p>
        <p className="muted small">Revision: draft 0.1 — 2026-11-30. Owner approval required before publication.</p>
      </div>
    </>
  );
}
