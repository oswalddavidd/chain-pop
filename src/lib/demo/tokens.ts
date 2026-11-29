import { demoFact, DEMO_OBSERVED_AT, type Fact } from "../facts";

export const CHECKS = ["mint", "freeze", "metadata", "tax", "liquidity", "concentration", "insiders"] as const;
export type CheckKey = (typeof CHECKS)[number];
export type CheckResult = "pass" | "warn" | "fail" | "unknown";
export type Point = { date: string; price: number };

/** INVENTED tokens. Never attach demo numbers to a real project. */
export type DemoToken = {
  id: string; name: string; symbol: string; hue: string;
  facts: Record<"price" | "mcap" | "fdv" | "liquidity" | "volume" | "supplyTotal" | "supplyCirc", Fact<number>>;
  /** Shares of total supply, percent. */
  holders: { pools: number; top10: number; others: number };
  /** Percentage-point change in top-10 share over 30 days. */
  top10Change30d: number;
  checks: Record<CheckKey, CheckResult>;
  votes: { pop: number; flop: number };
  history: Point[];
};

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function series(seed: number, end: number, drift: number, vol: number): Point[] {
  const r = rng(seed), last = Date.parse(DEMO_OBSERVED_AT);
  let p = 1;
  const raw = Array.from({ length: 90 }, () => (p *= Math.exp(drift + (r() - 0.5) * vol)));
  const k = end / raw[89];
  return raw.map((v, i) => ({ date: new Date(last - (89 - i) * 864e5).toISOString().slice(0, 10), price: v * k }));
}

type Seed = Omit<DemoToken, "facts" | "history"> & { price: number; total: number; circ: number; liq: number; vol: number; seed: number; drift: number; swing: number };
const t = ({ price, total, circ, liq, vol, seed, drift, swing, ...rest }: Seed): DemoToken => ({
  ...rest,
  facts: { price: demoFact(price), mcap: demoFact(price * circ), fdv: demoFact(price * total), liquidity: demoFact(liq), volume: demoFact(vol), supplyTotal: demoFact(total), supplyCirc: demoFact(circ) },
  history: series(seed, price, drift, swing),
});

export const demoTokens: DemoToken[] = [
  t({ id: "demo-toast", name: "Grumpy Toaster", symbol: "TOASTD", hue: "#FF8A3D", price: 0.0184, total: 1e9, circ: 1e9, liq: 2.4e6, vol: 1.9e6, seed: 7, drift: 0.008, swing: 0.16, holders: { pools: 14, top10: 19, others: 67 }, top10Change30d: -2.1, checks: { mint: "pass", freeze: "pass", metadata: "warn", tax: "pass", liquidity: "pass", concentration: "pass", insiders: "unknown" }, votes: { pop: 812, flop: 431 } }),
  t({ id: "demo-angkot", name: "Moon Angkot", symbol: "ANGKOTD", hue: "#54B8FF", price: 0.00071, total: 1e10, circ: 8.2e9, liq: 310000, vol: 890000, seed: 21, drift: 0.018, swing: 0.3, holders: { pools: 6, top10: 47, others: 47 }, top10Change30d: 5.8, checks: { mint: "pass", freeze: "warn", metadata: "warn", tax: "pass", liquidity: "warn", concentration: "fail", insiders: "unknown" }, votes: { pop: 604, flop: 655 } }),
  t({ id: "demo-noodle", name: "Noodle Protocol", symbol: "NOODLD", hue: "#FFD54A", price: 1.42, total: 1.2e8, circ: 4.1e7, liq: 5.8e6, vol: 2.2e6, seed: 33, drift: 0.002, swing: 0.09, holders: { pools: 11, top10: 38, others: 51 }, top10Change30d: 0.4, checks: { mint: "warn", freeze: "pass", metadata: "pass", tax: "pass", liquidity: "pass", concentration: "warn", insiders: "unknown" }, votes: { pop: 390, flop: 288 } }),
  t({ id: "demo-quack", name: "Laser Duck", symbol: "QUACKD", hue: "#3FD6A0", price: 0.0000092, total: 1e12, circ: 1e12, liq: 41000, vol: 12000, seed: 52, drift: -0.025, swing: 0.34, holders: { pools: 3, top10: 71, others: 26 }, top10Change30d: 11.3, checks: { mint: "fail", freeze: "fail", metadata: "warn", tax: "fail", liquidity: "fail", concentration: "fail", insiders: "unknown" }, votes: { pop: 97, flop: 1204 } }),
  t({ id: "demo-pillow", name: "Pillow Finance", symbol: "PILLOWD", hue: "#FF6FB5", price: 0.231, total: 4e8, circ: 3.1e8, liq: 3.1e6, vol: 640000, seed: 64, drift: -0.004, swing: 0.1, holders: { pools: 18, top10: 24, others: 58 }, top10Change30d: -0.8, checks: { mint: "pass", freeze: "pass", metadata: "pass", tax: "pass", liquidity: "pass", concentration: "warn", insiders: "unknown" }, votes: { pop: 451, flop: 402 } }),
];
export const findDemoToken = (id: string) => demoTokens.find((x) => x.id === id);
export function searchTokens(q: string) {
  const s = q.trim().toLowerCase().replace(/^\$/, "");
  return s ? demoTokens.filter((x) => [x.name, x.symbol, x.id].some((v) => v.toLowerCase().includes(s))) : demoTokens;
}
