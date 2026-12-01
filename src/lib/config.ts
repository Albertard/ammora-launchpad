// Single configuration file for brand, chain, graduation policy and blocked Configs.
// Edit this file to rebrand the launchpad; no other file hard-codes brand or policy.
export const BRAND = {
  name: "Ardira Launchpad",
  tagline: "Discover, launch and trade tokens on GIWA Sepolia",
  accent: "#6d28d9", // restrained violet
  theme: "light",
  language: "en",
} as const;

export const CHAIN = {
  id: 91342,
  name: "GIWA Sepolia",
  rpcUrl: "https://sepolia-rpc.giwa.io",
  explorerUrl: "https://sepolia-explorer.giwa.io",
  deployment: "auto-route",
  protocolVersion: 4,
  quoteSymbol: "WETH",
  quoteDecimals: 18,
} as const;

export const SDK_VERSIONS = {
  sdk: "0.3.9",
  math: "0.3.0",
} as const;

// Default graduation policy: 6.5 WETH in the curve's net quote reserve.
// This is a reserve target, NOT a market-cap target. Reaching it means
// ReadyToMigrate; only a completed, reconciled migration creates Migrated.
export const GRADUATION = {
  profileId: "standard-6-5-weth",
  label: "Standard target — 6.5 WETH",
  quoteSymbol: "WETH",
  quoteDecimals: 18,
  targetHuman: "6.5",
  targetRaw: 6500000000000000000n, // 6.5 WETH, 18 decimals
  metric: "net quote reserve on the curve",
} as const;

// Known non-graduating GIWA Config #6 — BLOCKED before live creation.
// Source: docs/launchpad-graduation.json (blockedConfigs), evidence block 41665456.
export const BLOCKED_CONFIGS = [
  {
    chainId: 91342,
    registry: "0x6d043014972b87406C4757a5f2d655A24e0b0aF9",
    configId: "6",
    configHash:
      "0x6048908774397e0691bb0e19f72dabb790eb0d892d6081d3622b39e7f738e667",
    status: "blocked-for-new-launches",
    reason:
      "Full curve sells total supply without reserving derived graduation base; zero-threshold supply validation misses the nonzero destination requirement.",
    evidenceBlock: 41665456,
    evidenceCurve: "0x5DBf2731BF5F62Db48fF01f71c1cec87A6D49384",
  },
] as const;

export function isConfigBlocked(chainId: number, registry: string, configId: string, configHash?: string): boolean {
  return BLOCKED_CONFIGS.some(
    (b) =>
      b.chainId === chainId &&
      b.registry.toLowerCase() === registry.toLowerCase() &&
      b.configId === String(configId) &&
      (!configHash || b.configHash.toLowerCase() === configHash.toLowerCase()),
  );
}

export const MODE = {
  // DEMO mode: deterministic fictional data, simulated quotes/trades, no wallet required.
  // LIVE mode requires a connected wallet + operator-reviewed policy and is disabled
  // in this local build until those are configured.
  current: "DEMO" as "DEMO" | "LIVE",
} as const;

export type PreviewScenario = "visitor" | "holder" | "creator" | "vesting-recipient";
export const PREVIEW_SCENARIOS: { id: PreviewScenario; label: string; hint: string }[] = [
  { id: "visitor", label: "Visitor", hint: "Browsing without a wallet" },
  { id: "holder", label: "Holder", hint: "Holds demo tokens, can trade" },
  { id: "creator", label: "Creator", hint: "Owns demo launches, manages them" },
  { id: "vesting-recipient", label: "Vesting recipient", hint: "Has a demo token release to claim" },
];
