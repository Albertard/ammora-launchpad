import Link from "next/link";
import { notFound } from "next/navigation";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

const NAMES: Record<string, string> = { staking: "Staking", vaults: "Vaults", presales: "Presales", airdrops: "Airdrops / Merkle claims" };

export default async function EarnModule({ params }: { params: Promise<{ module: string; chainId: string; contract: string }> }) {
  const { module, chainId, contract } = await params;
  if (chainId !== String(CHAIN.id) || !NAMES[module]) notFound();
  return (
    <>
      <p className="small"><Link href="/earn">← Earn</Link></p>
      <h1>{NAMES[module]} <span className="badge badge-demo">DEMO</span></h1>
      <div className="card">
        <dl className="kv">
          <dt>Module</dt><dd>{NAMES[module]}</dd>
          <dt>Contract</dt><dd className="mono">{decodeURIComponent(contract)}</dd>
          <dt>Chain</dt><dd>{CHAIN.name} ({CHAIN.id})</dd>
          <dt>Status</dt><dd><span className="badge">Not configured on this deployment</span></dd>
        </dl>
        <p className="muted">This program is not configured for the selected deployment, so no position, eligibility or exit path can be shown. Deposit / participate / withdraw / cancel / refund / claim actions are offered only for a real, supported program contract — never for a placeholder address.</p>
        <p className="small muted">To enable a program, an operator configures it in the <Link href="/operator">Operator workspace</Link> (Capabilities tab) with its real contract, terms and proof/data service.</p>
      </div>
    </>
  );
}
