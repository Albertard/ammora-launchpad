// Local start orchestrator: `npm run start:local`
// 1. Check Node >= 20 and a free port (3000, else next free port).
// 2. Install locked dependencies once if node_modules is missing.
// 3. Seed the local DEMO database (idempotent, preserves user data).
// 4. Start the Next.js dev server in the background (its own process group),
//    wait for bounded readiness on /api/health, verify the response is this app.
// 5. Print the local URL and keep the server alive. Stops only its own processes.
import { spawn, execSync } from "node:child_process";
import { existsSync, copyFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import net from "node:net";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const logPath = join(root, ".next", "dev.log");

function nodeMajor() { return Number(process.versions.node.split(".")[0]); }
if (nodeMajor() < 20) { console.error(`Node >= 20 required, got ${process.version}`); process.exit(1); }

function portFree(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once("error", () => resolve(false));
    s.once("listening", () => { s.close(() => resolve(true)); });
    s.listen(port, "127.0.0.1");
  });
}
async function pickPort() {
  for (let p = 3000; p < 3020; p++) if (await portFree(p)) return p;
  throw new Error("No free port in 3000-3019");
}

async function waitReady(url, tries = 60) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const j = await res.json();
        if (j && j.mode === "DEMO" && j.status === "ok") return j;
      }
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Server did not become ready at ${url}`);
}

const port = await pickPort();
console.log(`start:local — port ${port}`);

// Install deps once if needed.
if (!existsSync(join(root, "node_modules"))) {
  console.log("start:local — installing dependencies…");
  const cmd = existsSync(join(root, "package-lock.json")) ? "npm ci --no-audit --no-fund" : "npm install --no-audit --no-fund";
  execSync(cmd, { cwd: root, stdio: "inherit" });
} else {
  console.log("start:local — node_modules present, skipping install.");
}

// Seed (idempotent).
execSync("node scripts/seed.mjs", { cwd: root, stdio: "inherit" });

// Start dev server in its own process group; log to .next/dev.log.
import { openSync } from "node:fs";
const logFd = openSync(logPath, "a");
const child = spawn("npx", ["next", "dev", "-p", String(port)], {
  cwd: root, detached: true, stdio: ["ignore", logFd, logFd],
});
child.unref();
writeFileSync(join(root, ".next", "dev.pid"), String(child.pid));
console.log(`start:local — dev server pid ${child.pid}, log ${logPath}`);

const health = await waitReady(`http://127.0.0.1:${port}/api/health`);
console.log("start:local — READY");
console.log(`  URL:      http://localhost:${port}`);
console.log(`  Health:   http://localhost:${port}/api/health`);
console.log(`  Mode:     ${health.mode} · chain ${health.chain.id} (${health.chain.name}) · tokens ${health.tokens}`);
console.log(`  Graduation: ${health.graduation.targetWeth} WETH net quote reserve · blocked Configs: ${health.blockedConfigs.map((b) => `#${b.configId}`).join(", ")}`);
console.log(`  To stop:  kill $(cat .next/dev.pid)   (stops only this app's server)`);

// Snapshot the seeded DB as the canonical snapshot for future restores.
const dbPath = join(root, "data", "db.json");
const seedPath = join(root, "data", "seed.json");
if (existsSync(dbPath) && !existsSync(seedPath)) {
  copyFileSync(dbPath, seedPath);
  console.log("start:local — snapshotted data/db.json to data/seed.json (canonical DEMO seed).");
}
console.log("start:local — server kept alive in the background.");
process.exit(0);
