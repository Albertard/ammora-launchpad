import Link from "next/link";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export default function GetStarted() {
  return (
    <>
      <h1>Get started</h1>
      <p className="muted">Plain-language setup for this launchpad on {CHAIN.name} ({CHAIN.id}).</p>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>1. Browse without a wallet</h3>
        <p>Discover, token pages, charts and help all work without connecting. Use the Preview scenario selector in the header to inspect visitor, holder, creator and vesting-recipient states in DEMO.</p>
        <h3>2. Connect a wallet (live mode)</h3>
        <p>Use the <strong>Connect wallet</strong> button in the header. It uses your browser&apos;s injected wallet (for example MetaMask). Your wallet must be on {CHAIN.name} ({CHAIN.id}); if it is on another network you will see a clear switch prompt. Never share a seed phrase or private key with anyone — this site never asks for one.</p>
        <h3>3. Get testnet funds</h3>
        <p>Live trading on a testnet needs testnet ETH for gas and the quote asset. Funding links are configured by the operator; this DEMO build lists none because no live funding is configured. The GIWA Sepolia faucet is a browser mining faucet (faucet.giwa.io).</p>
        <h3>4. Launch, trade, graduate</h3>
        <p><Link href="/create">Create a token</Link> under the reviewed 6.5 WETH graduation policy, trade it on its page, and watch graduation progress. Reaching 6.5 WETH net quote reserve means ReadyToMigrate — migration is a separate, reconciled step.</p>
        <h3>5. Claim revenue and releases</h3>
        <p>Fees accrue on the <Link href="/revenue">Revenue</Link> page; token releases are claimed on the <Link href="/vesting">Vesting</Link> page. Claims verify the actual received amount — a zero claim is not payment.</p>
      </div>
    </>
  );
}
