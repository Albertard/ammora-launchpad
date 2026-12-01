import { NextResponse } from "next/server";
import { loadDb } from "@/lib/store";
import { deploymentSummary } from "@/lib/sdk";
import { GRADUATION, BLOCKED_CONFIGS, CHAIN } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = loadDb();
  let sdk: ReturnType<typeof deploymentSummary> | { error: string };
  try { sdk = deploymentSummary(); } catch (e) { sdk = { error: (e as Error).message }; }
  return NextResponse.json({
    status: "ok",
    mode: "DEMO",
    chain: { id: CHAIN.id, name: CHAIN.name },
    tokens: db.tokens.length,
    trades: db.trades.length,
    seededAt: db.seededAt,
    graduation: { profile: GRADUATION.profileId, targetWeth: GRADUATION.targetHuman, metric: GRADUATION.metric },
    blockedConfigs: BLOCKED_CONFIGS.map((b) => ({ chainId: b.chainId, configId: b.configId, status: b.status })),
    sdk,
    storage: "local JSON file (data/db.json) + local uploads (public/uploads)",
    workers: "seed worker (scripts/seed.mjs) + start-local orchestrator (scripts/start-local.mjs)",
    at: new Date().toISOString(),
  });
}
