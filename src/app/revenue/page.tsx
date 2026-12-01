import { loadDb } from "@/lib/store";
import RevenueClient from "@/components/RevenueClient";

export const dynamic = "force-dynamic";

export default async function Revenue() {
  const db = loadDb();
  return (
    <>
      <h1>Revenue and claims <span className="badge badge-demo">DEMO</span></h1>
      <p className="muted">FeeVault, Partner and LP income kept separate. Each claim shows its source, entitlement and payout recipient; only verified receipts count as paid.</p>
      <RevenueClient initial={db.revenue} />
    </>
  );
}
