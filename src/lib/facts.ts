/**
 * Every chain-derived value travels with its provenance. UI renders values only
 * through <FactValue>, so a number cannot reach the screen without a source.
 */
export type FactStatus = "verified" | "demo" | "unknown";
export type Fact<T> = { value: T | null; status: FactStatus; source: string; observedAt: string };

/** Fixed, so demo pages are deterministic across server and client. */
export const DEMO_OBSERVED_AT = "2026-11-29T00:00:00.000Z";

export const demoFact = <T>(value: T | null): Fact<T> => ({
  value,
  status: value === null ? "unknown" : "demo",
  source: "Demo data",
  observedAt: DEMO_OBSERVED_AT,
});
