// Local JSON-file database (data/db.json). DEMO only: deterministic seed,
// idempotent re-seed, preserves user drafts/settings across restarts.
// On read-only filesystems (e.g. Vercel serverless) writes fall back to an
// in-memory store so requests never crash (see saveDb).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { DEMO_TOKENS, tradesFor, type DemoToken } from "./demo-data";

export interface DbTrade {
  id: string;
  tokenId: string;
  side: "buy" | "sell";
  amountWeth: number;
  amountTokens: number;
  maker: string;
  timeAgoMin: number;
  demo: boolean;
}

export interface DbHolding { tokenId: string; tokens: number; costWeth: number }
export interface DbDraft {
  id: string; name: string; symbol: string; description: string;
  website: string; twitter: string; telegram: string;
  configId: string; firstBuyWeth: number; updatedAt: string;
}
export interface DbVestingLock {
  id: string; tokenId: string; recipient: string; amount: number;
  claimed: number; cliffDays: number; durationDays: number; startAgoDays: number;
}
export interface DbJournal { id: string; kind: string; label: string; hash: string; at: string; status: string }

export interface Db {
  version: number;
  seededAt: string;
  tokens: (Omit<DemoToken, "quoteReserveRaw" | "totalSupplyRaw"> & { quoteReserveRaw: string; totalSupplyRaw: string })[];
  trades: DbTrade[];
  holdings: DbHolding[];
  drafts: DbDraft[];
  vestingLocks: DbVestingLock[];
  journal: DbJournal[];
  revenue: { feeVaultClaimable: number; partnerClaimable: number; lpClaimable: number; claimedTotal: number };
}

const DB_PATH = join(process.cwd(), "data", "db.json");

// In-memory fallback for read-only filesystems (e.g. Vercel serverless).
// saveDb() always updates this first; loadDb() prefers it over the file,
// so mutations survive across requests inside one warm instance even when
// the file can never be written.
let memoryDb: Db | null = null;

export function seedDb(): Db {
  const tokens = DEMO_TOKENS.map((t) => ({
    ...t,
    quoteReserveRaw: t.quoteReserveRaw.toString(),
    totalSupplyRaw: t.totalSupplyRaw.toString(),
  }));
  const trades: DbTrade[] = DEMO_TOKENS.flatMap((t) => tradesFor(t.id).map((x) => ({ ...x, demo: true })));
  return {
    version: 1,
    seededAt: new Date().toISOString(),
    tokens,
    trades,
    holdings: [
      { tokenId: "ember", tokens: 125000, costWeth: 0.052 },
      { tokenId: "lagoon", tokens: 84000, costWeth: 0.096 },
      { tokenId: "summit", tokens: 21000, costWeth: 0.12 },
    ],
    drafts: [],
    vestingLocks: [
      { id: "lock-1", tokenId: "summit", recipient: "demo-holder", amount: 50000, claimed: 12500, cliffDays: 30, durationDays: 180, startAgoDays: 45 },
      { id: "lock-2", tokenId: "aurora", recipient: "demo-holder", amount: 80000, claimed: 0, cliffDays: 90, durationDays: 365, startAgoDays: 20 },
    ],
    journal: [
      { id: "j1", kind: "trade", label: "Bought 125,000 EMBR (DEMO)", hash: "0xdemo000000000000000000000000000000000000000000000000000000000001", at: new Date(Date.now() - 3600e3).toISOString(), status: "success" },
      { id: "j2", kind: "trade", label: "Bought 84,000 LAGN (DEMO)", hash: "0xdemo000000000000000000000000000000000000000000000000000000000002", at: new Date(Date.now() - 7200e3).toISOString(), status: "success" },
    ],
    revenue: { feeVaultClaimable: 0.42, partnerClaimable: 0.18, lpClaimable: 0.07, claimedTotal: 1.15 },
  };
}

export function loadDb(): Db {
  if (memoryDb) return memoryDb;
  if (!existsSync(DB_PATH)) {
    const db = seedDb();
    saveDb(db);
    return db;
  }
  try {
    const parsed = JSON.parse(readFileSync(DB_PATH, "utf8")) as Db;
    if (parsed.version !== 1 || !Array.isArray(parsed.tokens) || parsed.tokens.length === 0) {
      const db = seedDb();
      saveDb(db);
      return db;
    }
    memoryDb = parsed;
    return parsed;
  } catch {
    const db = seedDb();
    saveDb(db);
    return db;
  }
}

export function saveDb(db: Db): void {
  memoryDb = db;
  try {
    mkdirSync(join(process.cwd(), "data"), { recursive: true });
    writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch (err) {
    // Read-only filesystem (e.g. Vercel serverless): keep the DEMO data in
    // memory only instead of crashing the request. Local behaviour is
    // unchanged — the file is still written whenever it can be.
    console.warn("[store] cannot persist data/db.json, using in-memory demo DB:", (err as Error).message);
  }
}

export function getToken(db: Db, id: string) {
  const t = db.tokens.find((x) => x.id === id || x.address.toLowerCase() === id.toLowerCase());
  if (!t) return null;
  return { ...t, quoteReserveRaw: BigInt(t.quoteReserveRaw), totalSupplyRaw: BigInt(t.totalSupplyRaw) };
}
