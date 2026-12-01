import Link from "next/link";

export const dynamic = "force-dynamic";

export default function Help() {
  return (
    <>
      <h1>Help and support</h1>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>How do I launch a token?</h3>
        <p>Open <Link href="/create">Create</Link>, fill in details and an image, pick the reviewed 6.5 WETH policy (Config #6 is blocked), review allocations and an optional first buy, then create. In DEMO the launch is recorded locally; live creation signs a transaction with your wallet.</p>
        <h3>How do I trade?</h3>
        <p>Open any token page, use the Buy/Sell panel, review the quote (fee, price impact, minimum received) and confirm. In DEMO the trade updates the local ledger only.</p>
        <h3>What does graduation mean?</h3>
        <p>When a curve&apos;s net quote reserve reaches 6.5 WETH, the token is ReadyToMigrate. Migration moves liquidity into a graduated pool — a separate, reconciled step. Only a completed migration creates the graduated-pool state.</p>
        <h3>How do I receive fees?</h3>
        <p>Trading fees accrue to the FeeVault. Claim them on the <Link href="/revenue">Revenue</Link> page. Claims are verified against actual received amounts.</p>
        <h3>How do I claim a token release?</h3>
        <p>Open <Link href="/vesting">Token releases</Link>, pick your lock, and claim what has vested. The connected wallet must be the eligible recipient.</p>
        <h3>A transaction failed or is stuck</h3>
        <p>Check the receipt on the <Link href="/activity">Activity</Link> page and the explorer link on the transaction page. Do not re-submit an uncertain transaction without reconciling its receipt, nonce and canonical block first. If a page shows an error state, it explains what is missing and what to do next.</p>
        <h3>Report a problem</h3>
        <p>This DEMO build has no configured support channel. The operator adds a real support/report entry point in the Operator workspace — this page never invents a contact and never asks for a secret.</p>
      </div>
    </>
  );
}
