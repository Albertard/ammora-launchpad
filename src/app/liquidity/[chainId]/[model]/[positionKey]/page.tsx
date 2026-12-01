import Link from "next/link";
import { notFound } from "next/navigation";
import { loadDb, getToken } from "@/lib/store";
import { fmtNum, fmtWeth } from "@/lib/format";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function LiquidityPosition({ params }: { params: Promise<{ chainId: string; model: string; positionKey: string }> }) {
  const { chainId, model, positionKey } = await params;
  if (chainId !== String(CHAIN.id)) notFound();
  const db = loadDb();
  const tokenId = decodeURIComponent(positionKey).replace(/-pos-1$/, "");
  const token = getToken(db, tokenId);
  if (!token || token.phase !== "graduated") notFound();
  return (
    <>
      <p className="small"><Link href="/liquidity">← Liquidity</Link></p>
      <h1>Position: {token.name} / WETH <span className="badge badge-demo">DEMO</span></h1>
      <div className="card">
        <dl className="kv">
          <dt>Model</dt><dd>{model === "arl" ? "ARL concentrated" : model.toUpperCase()} (DEMO)</dd>
          <dt>Position key</dt><dd className="mono">{decodeURIComponent(positionKey)}</dd>
          <dt>Pool</dt><dd><Link href={`/launch/${CHAIN.id}/${token.address}`}>{token.name} / WETH</Link></dd>
          <dt>Principal (DEMO)</dt><dd>{fmtWeth(1.25, 2)} · 1,850,000 {token.symbol}</dd>
          <dt>Fees earned (DEMO)</dt><dd>{fmtWeth(0.07, 4)}</dd>
          <dt>Range</dt><dd>Full range (DEMO sample)</dd>
          <dt>Owner</dt><dd className="mono">demo-holder</dd>
        </dl>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn btn-secondary" disabled title="Live action — needs a connected wallet and a real position">Add liquidity (DEMO — disabled)</button>
          <button className="btn btn-secondary" disabled title="Live action — needs a connected wallet and a real position">Remove (DEMO — disabled)</button>
          <button className="btn btn-secondary" disabled title="Live action — needs a connected wallet and a real position">Claim fees (DEMO — disabled)</button>
        </div>
        <p className="small muted" style={{ marginTop: 12 }}>Position actions are disabled in DEMO: they move real funds on-chain and require the position owner&apos;s connected wallet. The position key resolves to the exact manager / pool / owner / salt identity in live mode.</p>
      </div>
    </>
  );
}
