import Link from "next/link";

export const dynamic = "force-dynamic";

export default function Rewards() {
  return (
    <>
      <h1>Points and rewards</h1>
      <div className="notice">
        <strong>No points program is configured for this launchpad.</strong> Points, rewards and APRs are never invented. If the operator defines a program, its reviewed rules, eligibility, calculation window and claim path will appear here.
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>What a configured program would show</h3>
        <ul>
          <li>Reviewed program rules and eligibility</li>
          <li>Calculation window and your points history</li>
          <li>Any supported reward claim (with its on-chain verification)</li>
        </ul>
        <p className="small muted">This launchpad itself is a Builder submission for Ammora Season 2 — the builder reward draw (tAMM + SBT for approved builders) is run by Ammora, not by this app. See <Link href="/operator">Operator → Deployment</Link> for the submission checklist.</p>
      </div>
    </>
  );
}
