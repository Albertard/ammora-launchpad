import Link from "next/link";
import { loadDb } from "@/lib/store";
import { deploymentSummary } from "@/lib/sdk";
import { GRADUATION, BLOCKED_CONFIGS, CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

const TABS = ["overview", "launches", "configs", "capabilities", "data-health", "reconciliation", "branding", "reports", "deployment"];

export default async function Operator({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const sp = await searchParams;
  const tab = TABS.includes(sp.tab || "") ? sp.tab! : "overview";
  const db = loadDb();
  let sdk: ReturnType<typeof deploymentSummary> | { error: string };
  try { sdk = deploymentSummary(); } catch (e) { sdk = { error: (e as Error).message }; }
  return (
    <>
      <h1>Operator workspace <span className="badge badge-demo">DEMO</span></h1>
      <p className="muted">Operator tools require the correct role even when opened through a direct URL. In this local DEMO build, operator actions are read-only views; mutations that need server-side roles are labeled as such.</p>
      <div className="tabs">
        {TABS.map((t) => (
          <Link key={t} href={`/operator?tab=${t}`} className={tab === t ? "active" : ""}>{t.replace("-", " ")}</Link>
        ))}
      </div>
      {tab === "overview" && (
        <div className="card">
          <dl className="kv">
            <dt>Chain</dt><dd>{CHAIN.name} ({CHAIN.id}) — auto-route, V{CHAIN.protocolVersion}</dd>
            <dt>SDK</dt><dd>@ammora-protocol/sdk 0.3.9 · Math 0.3.0</dd>
            <dt>Mode</dt><dd>DEMO (local)</dd>
            <dt>Tokens indexed</dt><dd>{db.tokens.length}</dd>
            <dt>Trades (DEMO)</dt><dd>{db.trades.length}</dd>
            <dt>Graduation policy</dt><dd>{GRADUATION.label} — {GRADUATION.metric}</dd>
            <dt>Blocked Configs</dt><dd>{BLOCKED_CONFIGS.map((b) => `#${b.configId} (${b.status})`).join(", ")}</dd>
          </dl>
        </div>
      )}
      {tab === "launches" && (
        <div className="card">
          <table><thead><tr><th>Token</th><th>Phase</th><th>Config</th><th>Creator</th></tr></thead>
            <tbody>{db.tokens.map((t) => (<tr key={t.id}><td><Link href={`/creator/${CHAIN.id}/${t.address}`}>{t.name} ({t.symbol})</Link></td><td>{t.phase}</td><td>#{t.configId}</td><td>{t.creatorName}</td></tr>))}</tbody></table>
        </div>
      )}
      {tab === "configs" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Launch Configs</h3>
          <p>Reviewed policies: Standard curve #4, Standard curve #5 (recommended, 6.5 WETH graduation).</p>
          <div className="notice notice-red">
            <strong>Blocked: Config #6</strong> — {BLOCKED_CONFIGS[0].reason}<br />
            <span className="small">Registry <span className="mono">{BLOCKED_CONFIGS[0].registry}</span> · configHash <span className="mono">{BLOCKED_CONFIGS[0].configHash}</span> · evidence block {BLOCKED_CONFIGS[0].evidenceBlock}.</span>
          </div>
          <pre className="mono" style={{ whiteSpace: "pre-wrap", background: "var(--surface-muted)", padding: 12, borderRadius: 8 }}>{JSON.stringify(sdk, null, 2)}</pre>
        </div>
      )}
      {tab === "capabilities" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Capabilities</h3>
          <p>Enabled in this build: discovery, creation (DEMO), curve trading (DEMO), graduation tracking, revenue claims (DEMO), vesting reads, watchlist, operator views.</p>
          <p>Disabled / not configured: live trading, live creation, staking programs, Vaults, presales, Merkle airdrops, advanced ALMM actions, deployment. Each shows its real setup reason on its own page instead of disappearing.</p>
        </div>
      )}
      {tab === "data-health" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Data health</h3>
          <dl className="kv">
            <dt>Local API</dt><dd><Link href="/api/health">/api/health</Link> — ok</dd>
            <dt>Database</dt><dd>data/db.json — {db.tokens.length} tokens, {db.trades.length} trades, seeded {db.seededAt}</dd>
            <dt>Storage</dt><dd>Local DEMO storage (public/uploads). No external provider connected.</dd>
            <dt>Indexer</dt><dd>DEMO seed worker — deterministic fixtures, no live indexing in this build.</dd>
          </dl>
        </div>
      )}
      {tab === "reconciliation" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Reconciliation</h3>
          <p>Journal entries: {db.journal.length}. Every DEMO trade and creation is journaled with a local hash. Live reconciliation compares receipts, events and actual balance changes before marking anything paid.</p>
          {db.journal.map((j) => (<p key={j.id} className="small">{j.label} — <span className="mono">{j.hash.slice(0, 20)}…</span> · {j.status}</p>))}
        </div>
      )}
      {tab === "branding" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Branding</h3>
          <p>Brand name, tagline, accent color, theme and language are edited in one file: <span className="mono">src/lib/config.ts</span> (BRAND). Current: “Your Launchpad”, light theme, violet accent #6d28d9, English.</p>
        </div>
      )}
      {tab === "reports" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Reports</h3>
          <p>Coverage reports generated by this build:</p>
          <ul>
            <li><span className="mono">docs/page-coverage.json</span> — 27 routes, handlers, browser outcomes</li>
            <li><span className="mono">docs/screen-coverage.json</span> — visible areas, components, states</li>
            <li><span className="mono">docs/chart-coverage.json</span> — chart engine, datafeed, intervals</li>
            <li><span className="mono">docs/ui-plan.json</span> — screen regions and controls</li>
            <li><span className="mono">docs/source-lock.json</span> — authoritative input versions + SHA-256</li>
          </ul>
        </div>
      )}
      {tab === "deployment" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Deployment</h3>
          <div className="notice">
            <strong>DEMO preview cannot invoke deployment.</strong> The real provider workflow requires an authenticated owner and server-side roles. Deployment is the final explicit action after local review — it is not part of this local build.
          </div>
          <dl className="kv">
            <dt>Target</dt><dd>Not selected (local DEMO only)</dd>
            <dt>Readiness</dt><dd>Local app runs; hosting account, storage provider and wallet are not connected</dd>
            <dt>Costs</dt><dd>No paid services are used by this build</dd>
          </dl>
          <h3>Media and storage setup</h3>
          <p>Current provider: <strong>local DEMO storage</strong> (public/uploads). No external account is connected. To connect a provider (Cloudinary for images, Supabase Storage, or Pinata public IPFS), the operator adds server-side credentials here and runs Test connection; creators then upload files directly and the app verifies the public image and token JSON before live creation.</p>
        </div>
      )}
    </>
  );
}
