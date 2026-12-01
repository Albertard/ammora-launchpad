import Link from "next/link";
import { CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

const PROGRAMS = [
  { module: "staking", name: "Staking", desc: "Stake supported tokens in deployment-gated staking programs.", status: "Not configured on this deployment", href: `/earn/staking/${CHAIN.id}/0x0000000000000000000000000000000000000000` },
  { module: "vaults", name: "Vaults", desc: "Capability-gated Vaults with deposit / withdraw / claim paths.", status: "Not configured on this deployment", href: `/earn/vaults/${CHAIN.id}/0x0000000000000000000000000000000000000000` },
  { module: "presales", name: "Presales", desc: "Participate in presales with refund paths when they do not fill.", status: "Not configured on this deployment", href: `/earn/presales/${CHAIN.id}/0x0000000000000000000000000000000000000000` },
  { module: "airdrops", name: "Airdrops / Merkle claims", desc: "Claim allocations with Merkle proofs; eligibility is checked, not assumed.", status: "Not configured on this deployment", href: `/earn/airdrops/${CHAIN.id}/0x0000000000000000000000000000000000000000` },
];

export default function Earn() {
  return (
    <>
      <h1>Earn and distributions <span className="badge badge-demo">DEMO</span></h1>
      <p className="muted">Discover staking, Vaults, presales and airdrops. Each program shows its real capability and setup reason — no invented returns, APRs or rewards.</p>
      <div className="grid grid-2">
        {PROGRAMS.map((p) => (
          <div className="card" key={p.module} style={{ marginBottom: 0 }}>
            <h3 style={{ marginTop: 0 }}>{p.name}</h3>
            <p>{p.desc}</p>
            <p><span className="badge">{p.status}</span></p>
            <Link href={p.href}>Open program detail</Link>
          </div>
        ))}
      </div>
      <p className="small muted">Programs appear here only when the selected deployment actually supports them. Configure a program in the Operator workspace to enable it.</p>
    </>
  );
}
