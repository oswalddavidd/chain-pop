/**
 * Deterministic personality rules. AI never picks an archetype.
 * Thresholds are PROVISIONAL: they must be calibrated on real wallets in the
 * data spike. Bump RULES_VERSION whenever one changes.
 */
export const RULES_VERSION = "0.1-provisional";

export const ARCHETYPES = ["diamond", "degen", "swing", "whale", "ghost"] as const;
export type Archetype = (typeof ARCHETYPES)[number];

export type WalletMetrics = {
  ageDays: number;
  daysSinceActive: number;
  totalSwaps: number;
  swaps30d: number;
  distinctTokens: number;
  closedPositions: number;
  medianHoldDays: number | null;
  maxHoldDays: number | null;
  /** Share (0..1) of tokens bought within 7 days of their creation. */
  youngTokenShare: number | null;
  /** Tokens that were bought and fully sold more than once. */
  repeatRoundTrips: number;
  portfolioUsd: number | null;
};

export type Classification =
  | { kind: "match"; archetype: Archetype; confidence: "high" | "medium" | "low"; scores: Partial<Record<Archetype, number>>; runnerUp: Archetype | null }
  | { kind: "none"; reason: "not-enough-history" | "no-dominant-pattern" };

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function classify(m: WalletMetrics): Classification {
  if (m.totalSwaps < 10 || m.ageDays < 30) return { kind: "none", reason: "not-enough-history" };

  const s: Partial<Record<Archetype, number>> = {};
  if (m.daysSinceActive >= 180) s.ghost = clamp(0.8 + (m.daysSinceActive - 180) / 1825);
  if (m.portfolioUsd !== null && m.portfolioUsd >= 1e6) s.whale = clamp(0.65 + Math.log10(m.portfolioUsd / 1e6) * 0.2);
  if (m.medianHoldDays !== null && m.medianHoldDays >= 90 && m.closedPositions >= 5)
    s.diamond = clamp(0.6 + (m.medianHoldDays - 90) / 600);
  if (m.youngTokenShare !== null && m.swaps30d >= 100 && m.youngTokenShare >= 0.5)
    s.degen = clamp(0.5 + (m.youngTokenShare - 0.5) * 0.6 + Math.min(m.swaps30d, 600) / 3000);
  if (m.medianHoldDays !== null && m.medianHoldDays >= 2 && m.medianHoldDays <= 30 && m.repeatRoundTrips >= 3)
    s.swing = clamp(0.55 + Math.min(m.repeatRoundTrips, 20) / 50);

  const ranked = ARCHETYPES.filter((a) => s[a] !== undefined).sort((a, b) => s[b]! - s[a]!);
  if (ranked.length === 0) return { kind: "none", reason: "no-dominant-pattern" };

  const [top, second] = ranked;
  const lead = s[top]! - (second ? s[second]! : 0);
  const confidence = s[top]! >= 0.75 && lead >= 0.15 ? "high" : lead >= 0.08 ? "medium" : "low";
  return { kind: "match", archetype: top, confidence, scores: s, runnerUp: second ?? null };
}

export const BADGES = ["og", "centurion", "explorer", "ironGrip", "selective"] as const;
export type Badge = (typeof BADGES)[number];

export function earnedBadges(m: WalletMetrics): Badge[] {
  const out: Badge[] = [];
  if (m.ageDays >= 1000) out.push("og");
  if (m.totalSwaps >= 100) out.push("centurion");
  if (m.distinctTokens >= 50) out.push("explorer");
  if ((m.maxHoldDays ?? 0) >= 365) out.push("ironGrip");
  if (m.totalSwaps >= 10 && m.distinctTokens <= 12) out.push("selective");
  return out;
}

/** Face-off rounds compare behavior, never profit. */
export const ROUNDS = ["patience", "pace", "range", "age"] as const;
export type Round = (typeof ROUNDS)[number];
export const roundValue = (r: Round, m: WalletMetrics): number | null =>
  r === "patience" ? m.medianHoldDays : r === "pace" ? m.swaps30d : r === "range" ? m.distinctTokens : m.ageDays;

export type RoundResult = { round: Round; a: number | null; b: number | null; winner: "a" | "b" | "draw" | "unknown" };
export function faceOff(a: WalletMetrics, b: WalletMetrics) {
  const rounds: RoundResult[] = ROUNDS.map((round) => {
    const x = roundValue(round, a), y = roundValue(round, b);
    const winner = x === null || y === null ? "unknown" : x === y ? "draw" : x > y ? "a" : "b";
    return { round, a: x, b: y, winner };
  });
  const aWins = rounds.filter((r) => r.winner === "a").length;
  const bWins = rounds.filter((r) => r.winner === "b").length;
  return { rounds, aWins, bWins, winner: aWins === bWins ? ("draw" as const) : aWins > bWins ? ("a" as const) : ("b" as const) };
}
