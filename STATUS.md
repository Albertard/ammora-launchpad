# Ammora Builder — launchpad app STATUS

**Built:** 2026-11-30 (local build, no deploy, no signing, no wallet use)
**Location:** `~/workspace/ammora-airdrop/builder/`
**Stack:** Next.js 15 App Router + React 19 + strict TypeScript + viem + `@ammora-protocol/sdk` 0.3.9 (Math 0.3.0), Node 24, GIWA Sepolia chain 91342 (auto-route, V4)
**Mode:** DEMO only — 12 fictional tokens, deterministic seed, simulated quotes/trades. No real funds, no mainnet.

## What was built

- **27 routes** (all in `docs/page-coverage.json`): Discover `/`, Explore `/launches`,
  Watchlist, Token detail `/launch/[chainId]/[token]` (chart + trade panel + trades/holders/about/releases tabs),
  Create wizard `/create` (details → policy → allocations → first buy → review),
  Creation result, Creator profile, Portfolio, Activity, Creator workspace + per-launch manager,
  Revenue (FeeVault/Partner/LP claims, DEMO), Vesting + lock detail, Liquidity + position,
  Earn + program detail, Transaction receipt, Settings, Get started, Help, Terms (draft),
  Privacy (draft), Operator workspace (9 tabs incl. Deployment + Media/storage setup),
  Terminal (3 columns), Rewards (no program configured — stated, not invented).
- **Local stack:** JSON-file DB (`data/db.json`, seeded idempotently, preserves user data),
  Next.js route handlers (`src/app/api/*`: health, tokens, token detail, quote, trade, drafts, launches, upload),
  local DEMO file storage (`public/uploads`), seed + start orchestrator (`scripts/start-local.mjs`).
- **SDK verified:** `giwaSepoliaAutoRouteDeployment` loads — chain 91342, protocolVersion 4,
  registry `0x6d043014972b87406C4757a5f2d655A24e0b0aF9`, factory `0x35353a2Dab7426EcCAe6f5FB267702a542ab68fA`,
  1,095 exports. Used read-only (deployment catalog + TokenLock deployment).
- **Graduation policy:** default 6.5 WETH net quote reserve (`standard-6-5-weth`,
  threshold raw `6500000000000000000`). **Config #6 BLOCKED** before live creation
  (registry `0x6d04…0aF9`, configHash `0x6048908774397e0691bb0e19f72dabb790eb0d892d6081d3622b39e7f738e667`,
  evidence block 41665456) — enforced in the create wizard, the launches API and the drafts API.
- **Charts:** TradingView Lightweight Charts preview with sample hourly candles + volume,
  with an SVG fallback if the library fails to load. Full Advanced Charts needs the
  operator's authorized TradingView distribution + a typed token datafeed (see `docs/chart-coverage.json`).
- **Docs:** all 21 authoritative inputs fetched into `docs/src-*` with SHA-256 in
  `docs/source-lock.json`; full build prompt saved as `docs/build-prompt.md`;
  `docs/page-coverage.json`, `docs/screen-coverage.json`, `docs/chart-coverage.json`, `docs/ui-plan.json`.

## How to start (exact commands)

```bash
cd ~/workspace/ammora-airdrop/builder
npm run start:local
# → installs locked deps once if needed, seeds DEMO DB (idempotent),
#   starts the dev server, waits for /api/health, prints the URL.
#   Server: http://localhost:3000  (port 3000, or next free port 3000–3019)
#   Health: http://localhost:3000/api/health
#   Stop:   kill $(cat .next/dev.pid)   (stops only this app's server)
```

Other commands: `npm run dev`, `npm run build`, `npm run typecheck`, `npm run seed`.

## What was verified (2026-11-30, local)

- `npm run typecheck` — clean. `npm run build` — success, all 27 routes.
- `npm run start:local` — READY on port 3000; health `ok`, DEMO, chain 91342, 12 tokens.
- **All 27 routes return HTTP 200 with the correct H1** (curl against the running server).
- **Quote:** buy 0.1 WETH EMBR → 152.601156 EMBR out, fee 0.001 WETH, impact 23.57%.
- **DEMO trade:** buy 0.05 WETH EMBR → receipt `demo-1796057682534`, curve reserve 0.42 → 0.4695 WETH.
- **Config #6 blocked:** create + draft with configId `6` → HTTP 409 with the exact reason + configHash.
- **DEMO create:** Config #5 launch `TestMint` created (hash `0xdemo8474…`), result page + token page 200, appears on Discover.
- **Draft save** works; health registry matches the SDK catalog.
- Test artifacts were removed afterwards (DB restored from `data/seed.json` — pristine: 12 tokens, 144 trades).
- **Bug found & fixed during verification:** `TokenCard` lacked `"use client"` so the Watch button's
  event handler crashed `/`, `/terminal`, `/creator` with 500. Fixed, server restarted, all routes re-verified 200.

## What is still missing for the Builder submission

The mission page submission needs **(1) a project name, (2) a deployed URL, (3) a website URL**.
None of these exist yet — deployment is a later, explicit step:

1. **Project name** — owner decision. Default brand in the app is "Your Launchpad"
   (editable in one file: `src/lib/config.ts` → `BRAND`).
2. **Deployment** — no hosting account exists. Deploy from Operator → Deployment tab
   after local review; requires an authenticated owner + server-side roles + a chosen
   hosting provider. Local preview cannot invoke deployment by design.
3. **Website URL** — the public URL produced by step 2.
4. **Storage provider** — local DEMO storage only. Connect Cloudinary / Supabase Storage /
   Pinata (operator step, Operator → Deployment → Media and storage setup) before live creation.
5. **Live trading / live creation** — disabled in DEMO. Needs a connected wallet on GIWA Sepolia,
   the reviewed 6.5 WETH policy, and the real LaunchFactory flow (SDK builders, receipt reconciliation).
6. **TradingView Advanced Charts** — needs the operator's authorized distribution + typed datafeed.
7. **Terms / Privacy** — draft text only; owner approval required before publication.
8. **Points/rewards program** — none configured (page states this honestly).

## Submission progress (2026-12-01 ~00:00 WIB — owner: "submit builder km saja")

- **Project name SET: "Ardira Launchpad"** (`src/lib/config.ts` → `BRAND.name`,
  verified live on the homepage). Owner can rename later in the same one-line file.
- **Public URL — NOT obtainable from this VM (tunnels blocked by the egress proxy):**
  cloudflared quick tunnel → TLS handshake failure on `api.trycloudflare.com`;
  localtunnel → client ran but `https://ardira-launchpad.loca.lt` returned 503 Tunnel Unavailable;
  localhost.run SSH → connection reset by `198.19.0.1:3128`. Tunnel processes cleaned up.
  A tunnel URL would also be fragile (VM restarts kill it) — not suitable as the submission URL.
- **Stable deploy path (tomorrow):** Vercel via browser — create GitHub repo `Albertard/ammora-launchpad`
  (push via github.dev web UI, the established pattern), import in Vercel with GitHub OAuth, deploy.
  Vercel CLI exists (`/opt/hatch/bin/vercel`) but is NOT authenticated and login needs interactive OAuth.
- **Mission-page submission (tomorrow):** needs Albert's logged-in session (device browser) —
  the mission page modal submits to Ammora's backend with his `ammora_s2_auth` session;
  the VM cannot do it (data API unreachable, cloud browser cannot SIWE-sign with the agent key).
- **Payload ready:** name `Ardira Launchpad`, URL = Vercel URL (pending), website = same URL.
  App stays running locally (`localhost:3000`, health 200) for review.

- None blocking the local build. No paid service was used; no wallet was connected;
  the agent wallet key was never read (per task rules).
- The dev server is left RUNNING in the background (pid in `.next/dev.pid`, log `.next/dev.log`)
  for review at http://localhost:3000. Stop it with `kill $(cat .next/dev.pid)`.
- Known dev-server quirk: `next dev` log file can be deleted by rebuilds; if the log is
  missing, check the running process with `ps aux | grep next` instead.
