# Your Launchpad — Ammora launchpad (local DEMO build)

A complete local launchpad for Ammora on GIWA Sepolia (chain 91342), built from the
official docs prompt (`docs/build-prompt.md`, source: https://docs.ammora.org/#launchpad-builder).

- **Stack:** Next.js 15 App Router, React 19, strict TypeScript, viem, `@ammora-protocol/sdk` 0.3.9 (Math 0.3.0).
- **Mode:** DEMO only. 12 fictional tokens, deterministic seed data, simulated quotes/trades
  against a local bonding-curve ledger. No wallet is required; no transaction is sent.
- **Flows:** discover → create → trade → graduate → manage liquidity → receive revenue → claim vested tokens.
- **Graduation policy:** 6.5 WETH in the curve's net quote reserve (default profile `standard-6-5-weth`).
  Config #6 (GIWA, registry `0x6d04…0aF9`) is **blocked** before live creation.
- **Local stack:** JSON-file database (`data/db.json`, seeded idempotently), Next.js route
  handlers (`src/app/api/*`), local DEMO file storage (`public/uploads`), seed + start
  orchestrator (`scripts/start-local.mjs`).

## Start (local only)

```bash
npm run start:local
```

This installs locked dependencies once if needed, seeds the DEMO database
(idempotent — existing local data is preserved), starts the dev server, waits for
`/api/health` readiness and prints the local URL. The server keeps running in the
background; stop it with `kill $(cat .next/dev.pid)`.

Other commands: `npm run dev`, `npm run build`, `npm run typecheck`, `npm run seed`.

## Verify

- `curl http://localhost:3000/api/health` — status ok, mode DEMO, chain 91342, 12 tokens.
- Open `http://localhost:3000` — Discover with featured strip, market summary, filters.
- Token detail e.g. `/launch/91342/0x7777777777777777777777777777777777777777` — chart, trade panel, tabs.
- Create flow at `/create` — try Config #6 to see the block; create a DEMO launch.

## What is NOT done (needs owner input / later steps)

- **Deployment:** none. No hosting account, no public URL. Deploy is an explicit final
  action from the Operator → Deployment tab after local review.
- **Live trading / live creation:** disabled in DEMO. Needs a connected wallet on GIWA
  Sepolia, an operator-reviewed policy, and the real LaunchFactory flow.
- **Storage provider:** local DEMO storage only. Cloudinary / Supabase / Pinata connection
  is an operator step (Operator → Deployment → Media and storage setup).
- **TradingView Advanced Charts:** Lightweight Charts preview is implemented; the full
  Advanced Charts integration needs the operator's authorized TradingView distribution
  and a typed token datafeed (see `docs/chart-coverage.json`).
- **Points/rewards program:** none configured (the page says so instead of inventing one).
- **Terms/Privacy:** draft text only — owner approval required before publication.
- **Submission:** the Ammora Builder mission needs a project name, a (deployed) URL and a
  website URL. Supply those after deployment; see `STATUS.md`.

## Layout

- `src/lib/config.ts` — brand, chain, graduation policy, blocked Configs (edit brand here).
- `src/lib/demo-data.ts` — deterministic DEMO fixtures (12 tokens, candles, trades, holders).
- `src/lib/store.ts` — local JSON database + seed.
- `src/lib/curve.ts` — DEMO bonding-curve quote math (bigint).
- `src/lib/sdk.ts` — verified SDK deployment catalog (read-only).
- `src/app/` — 27 routes (see `docs/page-coverage.json`) + `src/app/api/*` local API.
- `src/components/` — AppShell, TokenCard, TradePanel, ChartPanel, RevenueClient.
- `docs/` — authoritative inputs (`src-*`), `source-lock.json` (SHA-256), coverage reports.
