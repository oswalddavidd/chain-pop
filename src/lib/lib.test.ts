import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { isSolanaAddress } from "./address";
import { demoTokens, searchTokens } from "./demo/tokens";
import { demoWallets, findDemoWallet } from "./demo/wallets";
import { people } from "./demo/people";
import { num, usd } from "./format";
import { getWallet } from "./provider";
import { classify, earnedBadges, faceOff } from "./wallet/classify";

const m = (x: string) => findDemoWallet(x)!.metrics;

describe("classifier", () => {
  it.each([["demo-stone", "diamond"], ["demo-sparky", "degen"], ["demo-metronome", "swing"], ["demo-bigblue", "whale"], ["demo-whoosh", "ghost"]])("%s → %s", (w, a) => {
    expect(classify(m(w))).toMatchObject({ kind: "match", archetype: a });
  });
  it("refuses to label thin history", () => expect(classify(m("demo-newbie"))).toEqual({ kind: "none", reason: "not-enough-history" }));
  it("a dormant wallet with little history is not a ghost", () =>
    expect(classify({ ...m("demo-whoosh"), totalSwaps: 5 })).toMatchObject({ kind: "none" }));
  it("unknown portfolio value never makes a whale", () => {
    const c = classify({ ...m("demo-bigblue"), portfolioUsd: null });
    expect(c.kind === "match" ? c.archetype : "none").not.toBe("whale");
  });
  it("respects the 90 day boundary", () => {
    expect(classify({ ...m("demo-stone"), medianHoldDays: 90 })).toMatchObject({ archetype: "diamond" });
    expect(classify({ ...m("demo-stone"), medianHoldDays: 89 })).toEqual({ kind: "none", reason: "no-dominant-pattern" });
  });
  it("people wear the archetype of their wallet", () => {
    for (const p of people) expect(classify(m(p.walletId))).toMatchObject({ archetype: p.archetype });
  });
  it("badges", () => expect(earnedBadges(m("demo-stone"))).toEqual(["og", "ironGrip", "selective"]));
});

describe("face-off", () => {
  it("is symmetric", () => {
    const x = faceOff(m("demo-stone"), m("demo-sparky")), y = faceOff(m("demo-sparky"), m("demo-stone"));
    expect([x.aWins, x.bWins]).toEqual([y.bWins, y.aWins]);
  });
  it("unknown never wins", () =>
    expect(faceOff({ ...m("demo-stone"), medianHoldDays: null }, m("demo-sparky")).rounds[0].winner).toBe("unknown"));
});

describe("addresses and lookups", () => {
  it("validates", () => {
    expect(isSolanaAddress("So11111111111111111111111111111111111111112")).toBe(true);
    expect(isSolanaAddress("11111111111111111111111111111111")).toBe(true);
    expect(isSolanaAddress("0x52908400098527886E0F7030069857D2E4169EE7")).toBe(false);
    expect(isSolanaAddress("hello")).toBe(false);
  });
  it("demo ids can never be real addresses", () => {
    for (const x of [...demoWallets, ...demoTokens]) expect(isSolanaAddress(x.id)).toBe(false);
  });
  it("a real address gets no invented data", async () =>
    expect(await getWallet("So11111111111111111111111111111111111111112")).toEqual({ kind: "not-connected" }));
  it("searches by name and $symbol", () => {
    expect(searchTokens("duck")[0].id).toBe("demo-quack");
    expect(searchTokens("$toastd")[0].id).toBe("demo-toast");
  });
});

describe("demo data", () => {
  it("is labeled and sums", () => {
    for (const t of demoTokens) {
      expect(t.holders.pools + t.holders.top10 + t.holders.others).toBe(100);
      for (const f of Object.values(t.facts)) expect(f.status).toBe("demo");
      expect(t.history.at(-1)!.price).toBeCloseTo(t.facts.price.value!, 12);
    }
  });
});

describe("format", () => {
  it("handles tiny, mid and large", () => {
    expect(usd(0.0000092, "en")).toBe("$0.0000092");
    expect(usd(1.42, "en")).toBe("$1.42");
    expect(usd(6400000, "en")).toBe("$6.4M");
    expect(num(0.3, "id")).toBe("0,3");
  });
});

describe("messages", () => {
  const keys = (o: object, p = ""): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${p}${k}.`) : [p + k]));
  it("English and Indonesian have identical keys", () => expect(keys(id).sort()).toEqual(keys(en).sort()));
});
