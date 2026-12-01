// Bonding-curve quote math (DEMO). Constant-product style curve over bigint
// amounts; 1% demo fee shown separately. Real quotes come from the SDK in
// LIVE mode; this module is labeled DEMO and is never used for live trades.
import { GRADUATION } from "./config";

export const DEMO_FEE_BPS = 100n; // 1%

// Constant product: x * y = k. Buying tokens with quote (WETH):
// tokensOut = y * dx / (x + dx) where x = quote reserve, y = token reserve.
export function quoteBuy(quoteReserve: bigint, tokenReserve: bigint, quoteIn: bigint): { tokensOut: bigint; fee: bigint; priceImpactPct: number } {
  const fee = (quoteIn * DEMO_FEE_BPS) / 10000n;
  const dx = quoteIn - fee;
  const tokensOut = (tokenReserve * dx) / (quoteReserve + dx);
  const impact = Number((dx * 10000n) / quoteReserve) / 100;
  return { tokensOut, fee, priceImpactPct: impact };
}

// Selling tokens for quote: quoteOut = x * dy / (y + dy).
export function quoteSell(quoteReserve: bigint, tokenReserve: bigint, tokensIn: bigint): { quoteOut: bigint; fee: bigint; priceImpactPct: number } {
  const quoteOut = (quoteReserve * tokensIn) / (tokenReserve + tokensIn);
  const fee = (quoteOut * DEMO_FEE_BPS) / 10000n;
  const impact = Number((tokensIn * 10000n) / tokenReserve) / 100;
  return { quoteOut: quoteOut - fee, fee, priceImpactPct: impact };
}

export function graduationProgress(quoteReserveRaw: bigint): { currentWeth: number; targetWeth: number; pct: number; remainingWeth: number; ready: boolean } {
  const current = Number(quoteReserveRaw) / 1e18;
  const target = Number(GRADUATION.targetRaw) / 1e18;
  return {
    currentWeth: current,
    targetWeth: target,
    pct: Math.min(100, (current / target) * 100),
    remainingWeth: Math.max(0, target - current),
    ready: quoteReserveRaw >= GRADUATION.targetRaw,
  };
}

// Human-readable WETH from raw bigint (18 decimals), up to 6 decimals.
export function formatWeth(raw: bigint): string {
  const neg = raw < 0n;
  const abs = neg ? -raw : raw;
  const whole = abs / 10n ** 18n;
  const frac = (abs % 10n ** 18n).toString().padStart(18, "0").slice(0, 6).replace(/0+$/, "");
  return `${neg ? "-" : ""}${whole.toString()}${frac ? "." + frac : ""}`;
}

export function formatTokens(raw: bigint, decimals = 18): string {
  const whole = raw / 10n ** BigInt(decimals);
  const frac = (raw % 10n ** BigInt(decimals)).toString().padStart(decimals, "0").slice(0, 2).replace(/0+$/, "");
  const w = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return frac ? `${w}.${frac}` : w;
}
