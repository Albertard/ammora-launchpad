// Deterministic DEMO fixtures. All tokens, addresses, prices and people are
// fictional and clearly labeled DEMO. Real mode must never silently fall back
// to these fixtures.
export type TokenPhase = "curve" | "near-graduation" | "graduated";

export interface DemoToken {
  id: string; // slug
  address: `0x${string}`;
  name: string;
  symbol: string;
  description: string;
  creator: `0x${string}`;
  creatorName: string;
  image: string; // emoji-free: initial letter avatar rendered by UI
  color: string;
  phase: TokenPhase;
  quoteReserveRaw: bigint; // net WETH reserve on the curve (18 decimals)
  totalSupplyRaw: bigint;
  priceWeth: number; // display only; quotes are computed by curve math
  marketCapWeth: number;
  volume24hWeth: number;
  change24hPct: number;
  holders: number;
  buyers24h: number;
  ageHours: number;
  website?: string;
  twitter?: string;
  telegram?: string;
  allocation: { salePct: number; lockedPct: number; migrationPct: number; creatorPct: number };
  configId: string;
  configLabel: string;
}

const A = (s: string) => s as `0x${string}`;
const W = (n: number) => BigInt(Math.round(n * 1e18)); // WETH raw from whole units
const SUPPLY = (n: number) => BigInt(Math.round(n * 1e9)) * 10n ** 9n; // 18 decimals

export const DEMO_TOKENS: DemoToken[] = [
  { id: "ember", address: A("0x1111111111111111111111111111111111111111"), name: "Ember", symbol: "EMBR", description: "A fictional demo token for a community campfire fund. DEMO data only.", creator: A("0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"), creatorName: "demo-creator-1", image: "E", color: "#dc2626", phase: "curve", quoteReserveRaw: W(0.42), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.00000042, marketCapWeth: 420, volume24hWeth: 12.4, change24hPct: 18.2, holders: 214, buyers24h: 31, ageHours: 5, website: "https://example.invalid/ember", twitter: "@ember_demo", allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "4", configLabel: "Standard curve #4" },
  { id: "lagoon", address: A("0x2222222222222222222222222222222222222222"), name: "Lagoon", symbol: "LAGN", description: "Fictional lagoon-cleanup game token. DEMO data only.", creator: A("0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"), creatorName: "demo-creator-2", image: "L", color: "#0891b2", phase: "curve", quoteReserveRaw: W(1.15), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.00000115, marketCapWeth: 1150, volume24hWeth: 48.9, change24hPct: 42.7, holders: 512, buyers24h: 88, ageHours: 11, twitter: "@lagoon_demo", allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "4", configLabel: "Standard curve #4" },
  { id: "quill", address: A("0x3333333333333333333333333333333333333333"), name: "Quill", symbol: "QUIL", description: "Fictional writing-club token. DEMO data only.", creator: A("0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"), creatorName: "demo-creator-1", image: "Q", color: "#7c3aed", phase: "curve", quoteReserveRaw: W(2.31), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.00000231, marketCapWeth: 2310, volume24hWeth: 21.2, change24hPct: -6.4, holders: 388, buyers24h: 44, ageHours: 26, website: "https://example.invalid/quill", allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "5", configLabel: "Standard curve #5" },
  { id: "moss", address: A("0x4444444444444444444444444444444444444444"), name: "Moss", symbol: "MOSS", description: "Fictional moss-garden DAO token. DEMO data only.", creator: A("0xcccccccccccccccccccccccccccccccccccccccc"), creatorName: "demo-creator-3", image: "M", color: "#16a34a", phase: "curve", quoteReserveRaw: W(0.08), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.00000008, marketCapWeth: 80, volume24hWeth: 2.1, change24hPct: 3.1, holders: 57, buyers24h: 9, ageHours: 2, allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "4", configLabel: "Standard curve #4" },
  { id: "tidal", address: A("0x5555555555555555555555555555555555555555"), name: "Tidal", symbol: "TIDL", description: "Fictional tide-table oracle token. DEMO data only.", creator: A("0xdddddddddddddddddddddddddddddddddddddddd"), creatorName: "demo-creator-4", image: "T", color: "#2563eb", phase: "curve", quoteReserveRaw: W(3.9), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.0000039, marketCapWeth: 3900, volume24hWeth: 96.3, change24hPct: 12.9, holders: 921, buyers24h: 121, ageHours: 49, website: "https://example.invalid/tidal", twitter: "@tidal_demo", telegram: "t.me/tidal_demo", allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "5", configLabel: "Standard curve #5" },
  { id: "harbor", address: A("0x6666666666666666666666666666666666666666"), name: "Harbor", symbol: "HRBR", description: "Fictional harbor-logistics token. DEMO data only.", creator: A("0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"), creatorName: "demo-creator-2", image: "H", color: "#ea580c", phase: "curve", quoteReserveRaw: W(0.95), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.00000095, marketCapWeth: 950, volume24hWeth: 15.7, change24hPct: -11.2, holders: 301, buyers24h: 27, ageHours: 19, allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "4", configLabel: "Standard curve #4" },
  { id: "summit", address: A("0x7777777777777777777777777777777777777777"), name: "Summit", symbol: "SMMT", description: "Fictional mountain-club token, close to graduation. DEMO data only.", creator: A("0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee"), creatorName: "demo-creator-5", image: "S", color: "#be185d", phase: "near-graduation", quoteReserveRaw: W(5.82), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.00000582, marketCapWeth: 5820, volume24hWeth: 210.5, change24hPct: 31.4, holders: 1480, buyers24h: 203, ageHours: 96, website: "https://example.invalid/summit", twitter: "@summit_demo", allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "5", configLabel: "Standard curve #5" },
  { id: "beacon", address: A("0x8888888888888888888888888888888888888888"), name: "Beacon", symbol: "BCN", description: "Fictional lighthouse-keepers token, close to graduation. DEMO data only.", creator: A("0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"), creatorName: "demo-creator-1", image: "B", color: "#ca8a04", phase: "near-graduation", quoteReserveRaw: W(6.11), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.00000611, marketCapWeth: 6110, volume24hWeth: 188.2, change24hPct: 8.8, holders: 1322, buyers24h: 176, ageHours: 120, twitter: "@beacon_demo", allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "5", configLabel: "Standard curve #5" },
  { id: "aurora", address: A("0x9999999999999999999999999999999999999999"), name: "Aurora", symbol: "AURA", description: "Fictional aurora-watchers token, graduated to a pool. DEMO data only.", creator: A("0xffffffffffffffffffffffffffffffffffffffff"), creatorName: "demo-creator-6", image: "A", color: "#059669", phase: "graduated", quoteReserveRaw: W(6.5), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.0000065, marketCapWeth: 6500, volume24hWeth: 320.8, change24hPct: 5.2, holders: 2104, buyers24h: 240, ageHours: 240, website: "https://example.invalid/aurora", twitter: "@aurora_demo", allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "5", configLabel: "Standard curve #5" },
  { id: "compass", address: A("0xabababababababababababababababababababab"), name: "Compass", symbol: "CMPS", description: "Fictional orienteering token, graduated to a pool. DEMO data only.", creator: A("0xcccccccccccccccccccccccccccccccccccccccc"), creatorName: "demo-creator-3", image: "C", color: "#4f46e5", phase: "graduated", quoteReserveRaw: W(6.5), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.0000065, marketCapWeth: 6500, volume24hWeth: 265.1, change24hPct: -2.3, holders: 1877, buyers24h: 198, ageHours: 312, allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "5", configLabel: "Standard curve #5" },
  { id: "willow", address: A("0xbcbcbcbcbcbcbcbcbcbcbcbcbcbcbcbcbcbcbcbc"), name: "Willow", symbol: "WLW", description: "Fictional willow-weaving token. DEMO data only.", creator: A("0xdddddddddddddddddddddddddddddddddddddddd"), creatorName: "demo-creator-4", image: "W", color: "#65a30d", phase: "curve", quoteReserveRaw: W(0.31), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.00000031, marketCapWeth: 310, volume24hWeth: 8.9, change24hPct: 9.6, holders: 143, buyers24h: 18, ageHours: 8, allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "4", configLabel: "Standard curve #4" },
  { id: "zephyr", address: A("0xcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcd"), name: "Zephyr", symbol: "ZPHR", description: "Fictional wind-sailing token. DEMO data only.", creator: A("0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee"), creatorName: "demo-creator-5", image: "Z", color: "#0e7490", phase: "curve", quoteReserveRaw: W(1.72), totalSupplyRaw: SUPPLY(1000), priceWeth: 0.00000172, marketCapWeth: 1720, volume24hWeth: 33.6, change24hPct: -4.1, holders: 466, buyers24h: 52, ageHours: 33, twitter: "@zephyr_demo", allocation: { salePct: 80, lockedPct: 10, migrationPct: 8, creatorPct: 2 }, configId: "4", configLabel: "Standard curve #4" },
];

// Deterministic pseudo-random OHLC candles from a seed (no Math.random at runtime).
export interface Candle { time: number; open: number; high: number; low: number; close: number; volume: number }
export function candlesFor(tokenId: string, points = 60): Candle[] {
  let seed = 0;
  for (const c of tokenId) seed = (seed * 31 + c.charCodeAt(0)) % 2147483647;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483647; return seed / 2147483647; };
  const base = 100;
  const out: Candle[] = [];
  let price = base * (0.7 + rnd() * 0.6);
  const now = Math.floor(Date.now() / 3600000) * 3600;
  for (let i = points - 1; i >= 0; i--) {
    const drift = (rnd() - 0.48) * 0.06;
    const open = price;
    const close = Math.max(1, open * (1 + drift));
    const high = Math.max(open, close) * (1 + rnd() * 0.02);
    const low = Math.min(open, close) * (1 - rnd() * 0.02);
    out.push({ time: now - i * 3600, open, high, low, close, volume: 50 + rnd() * 400 });
    price = close;
  }
  return out;
}

export interface DemoTrade { id: string; tokenId: string; side: "buy" | "sell"; amountWeth: number; amountTokens: number; maker: string; timeAgoMin: number }
export function tradesFor(tokenId: string): DemoTrade[] {
  let seed = 7;
  for (const c of tokenId) seed = (seed * 17 + c.charCodeAt(0)) % 2147483647;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483647; return seed / 2147483647; };
  return Array.from({ length: 12 }, (_, i) => ({
    id: `${tokenId}-t${i}`,
    tokenId,
    side: rnd() > 0.45 ? "buy" : "sell",
    amountWeth: Math.round((0.01 + rnd() * 1.8) * 1000) / 1000,
    amountTokens: Math.round((1000 + rnd() * 90000) * 10) / 10,
    maker: `0x${Math.floor(rnd() * 0xffff).toString(16).padStart(4, "0")}…${Math.floor(rnd() * 0xffff).toString(16).padStart(4, "0")}`,
    timeAgoMin: i * 3 + Math.floor(rnd() * 3),
  }));
}

export interface DemoHolder { address: string; sharePct: number }
export function holdersFor(tokenId: string): DemoHolder[] {
  let seed = 13;
  for (const c of tokenId) seed = (seed * 23 + c.charCodeAt(0)) % 2147483647;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483647; return seed / 2147483647; };
  const rows: DemoHolder[] = [{ address: "Curve (bonding)", sharePct: 62.4 }, { address: "Graduation reserve", sharePct: 8.0 }];
  let rest = 29.6;
  for (let i = 0; i < 8; i++) {
    const s = Math.round(rest * (0.1 + rnd() * 0.25) * 10) / 10;
    rows.push({ address: `0x${Math.floor(rnd() * 0xffffffff).toString(16).padStart(8, "0")}…${Math.floor(rnd() * 0xffff).toString(16).padStart(4, "0")}`, sharePct: s });
    rest -= s;
  }
  return rows;
}
