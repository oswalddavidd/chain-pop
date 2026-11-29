import type { WalletMetrics } from "../wallet/classify";

/** INVENTED. Ids are not valid Solana addresses, on purpose. */
export type DemoWallet = { id: string; name: string; metrics: WalletMetrics; holdBuckets: number[]; coverageSwaps: number };

export const HOLD_BUCKETS = ["<1d", "1-7d", "7-30d", "30-90d", "90-365d", "365d+"] as const;

const w = (id: string, name: string, holdBuckets: number[], metrics: WalletMetrics): DemoWallet => ({
  id, name, holdBuckets, metrics, coverageSwaps: Math.min(metrics.totalSwaps, 2000),
});

export const demoWallets: DemoWallet[] = [
  w("demo-stone", "stone.demo", [1, 2, 3, 4, 11, 6], { ageDays: 1420, daysSinceActive: 3, totalSwaps: 88, swaps30d: 2, distinctTokens: 11, closedPositions: 27, medianHoldDays: 214, maxHoldDays: 980, youngTokenShare: 0.04, repeatRoundTrips: 1, portfolioUsd: 48200 }),
  w("demo-sparky", "sparky.demo", [212, 61, 14, 5, 1, 0], { ageDays: 310, daysSinceActive: 0, totalSwaps: 3870, swaps30d: 540, distinctTokens: 602, closedPositions: 293, medianHoldDays: 0.3, maxHoldDays: 122, youngTokenShare: 0.91, repeatRoundTrips: 44, portfolioUsd: 1830 }),
  w("demo-metronome", "metronome.demo", [4, 29, 51, 12, 2, 0], { ageDays: 760, daysSinceActive: 1, totalSwaps: 640, swaps30d: 31, distinctTokens: 42, closedPositions: 98, medianHoldDays: 11, maxHoldDays: 140, youngTokenShare: 0.12, repeatRoundTrips: 18, portfolioUsd: 22600 }),
  w("demo-bigblue", "bigblue.demo", [2, 6, 9, 14, 8, 3], { ageDays: 1180, daysSinceActive: 5, totalSwaps: 412, swaps30d: 9, distinctTokens: 37, closedPositions: 42, medianHoldDays: 58, maxHoldDays: 702, youngTokenShare: 0.06, repeatRoundTrips: 5, portfolioUsd: 6400000 }),
  w("demo-whoosh", "whoosh.demo", [9, 14, 6, 2, 0, 0], { ageDays: 1290, daysSinceActive: 517, totalSwaps: 156, swaps30d: 0, distinctTokens: 39, closedPositions: 31, medianHoldDays: 5, maxHoldDays: 64, youngTokenShare: 0.41, repeatRoundTrips: 2, portfolioUsd: 12 }),
  w("demo-newbie", "newbie.demo", [1, 1, 0, 0, 0, 0], { ageDays: 12, daysSinceActive: 0, totalSwaps: 4, swaps30d: 4, distinctTokens: 3, closedPositions: 2, medianHoldDays: 1, maxHoldDays: 3, youngTokenShare: null, repeatRoundTrips: 0, portfolioUsd: 60 }),
];
export const findDemoWallet = (id: string) => demoWallets.find((x) => x.id === id);
