import { NextResponse } from "next/server";
import { loadDb, saveDb } from "@/lib/store";
import { GRADUATION } from "@/lib/config";
import { createHash } from "node:crypto";

export const dynamic = "force-dynamic";

// DEMO launch creation: validates the policy, blocks Config #6, and records a
// local demo launch. No wallet, no on-chain transaction. Live creation is a
// separate, wallet-signed flow that is disabled in this local build.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { name, symbol, description, website, twitter, telegram, configId, firstBuyWeth, imageUrl } = body as Record<string, string | number | undefined>;
  if (!name || !symbol) return NextResponse.json({ error: "name and symbol are required" }, { status: 400 });
  if (String(configId) === "6") {
    return NextResponse.json({
      error: "Config #6 is BLOCKED for new launches (known non-graduating GIWA config: full curve sells total supply without reserving derived graduation base). Use the reviewed 6.5 WETH policy (Config #5) instead.",
      blockedConfig: { chainId: 91342, configId: "6", configHash: "0x6048908774397e0691bb0e19f72dabb790eb0d892d6081d3622b39e7f738e667" },
    }, { status: 409 });
  }
  const db = loadDb();
  const address = `0x${createHash("sha256").update(`${name}-${symbol}-${Date.now()}`).digest("hex").slice(0, 40)}` as `0x${string}`;
  const id = String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `token-${Date.now()}`;
  if (db.tokens.some((t) => t.id === id || t.address.toLowerCase() === address.toLowerCase())) {
    return NextResponse.json({ error: "A token with this name already exists in DEMO." }, { status: 409 });
  }
  const firstBuy = Number(firstBuyWeth || 0);
  const quoteReserveRaw = BigInt(Math.round(firstBuy * 1e18));
  const hash = `0xdemo${createHash("sha256").update(`${address}-${Date.now()}`).digest("hex").slice(0, 56)}`;
  const token = {
    id, address, name: String(name), symbol: String(symbol).toUpperCase(),
    description: String(description || "Created in DEMO."), creator: "0x000000000000000000000000000000000000dEM0" as `0x${string}`,
    creatorName: "demo-you", image: String(symbol).toUpperCase().slice(0, 1), color: "#6d28d9",
    phase: "curve" as const, quoteReserveRaw: quoteReserveRaw.toString(),
    totalSupplyRaw: (1000n * 10n ** 18n).toString(),
    priceWeth: 0.00000001, marketCapWeth: 10, volume24hWeth: firstBuy, change24hPct: 0,
    holders: 1, buyers24h: firstBuy > 0 ? 1 : 0, ageHours: 0,
    website: website ? String(website) : undefined, twitter: twitter ? String(twitter) : undefined, telegram: telegram ? String(telegram) : undefined,
    allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 },
    configId: String(configId || "5"), configLabel: `Standard curve #${configId || "5"}`,
  };
  db.tokens.unshift(token);
  db.journal.unshift({ id: `j-${Date.now()}`, kind: "create", label: `Created ${token.name} (${token.symbol}) in DEMO`, hash, at: new Date().toISOString(), status: "success" });
  if (firstBuy > 0) db.holdings.push({ tokenId: id, tokens: 100000, costWeth: firstBuy });
  saveDb(db);
  return NextResponse.json({
    mode: "DEMO", hash, tokenId: id, address,
    graduation: { profile: GRADUATION.profileId, targetWeth: GRADUATION.targetHuman, metric: GRADUATION.metric },
    imageUrl: imageUrl ? String(imageUrl) : null,
    note: "DEMO launch recorded locally. A live launch requires a connected wallet, the reviewed 6.5 WETH policy, and an on-chain creation transaction.",
  });
}
