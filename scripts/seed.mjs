// Seed the local DEMO database (idempotent).
// - If data/db.json exists, it is PRESERVED (user drafts/trades/settings survive restarts).
// - If it is missing and a canonical snapshot (data/seed.json) exists, restore it.
// - Otherwise the Next.js server seeds lazily on first request via loadDb()
//   (src/lib/store.ts), and start-local snapshots the result to data/seed.json.
import { existsSync, copyFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dbPath = join(root, "data", "db.json");
const seedPath = join(root, "data", "seed.json");

mkdirSync(join(root, "data"), { recursive: true });
if (existsSync(dbPath)) {
  console.log("seed: data/db.json already exists — preserving existing local data.");
} else if (existsSync(seedPath)) {
  copyFileSync(seedPath, dbPath);
  console.log("seed: restored data/db.json from data/seed.json.");
} else {
  console.log("seed: no db.json and no seed.json — the server will seed lazily on first request (src/lib/store.ts loadDb).");
}
