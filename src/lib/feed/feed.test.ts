import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/feed/route";
import { cases, findCase } from "../demo/cases";
import { findPerson } from "../demo/people";
import { demoPosts } from "../demo/posts";
import { demoTokens, findDemoToken } from "../demo/tokens";
import { findDemoWallet } from "../demo/wallets";
import { parseSocial } from "../social";
import { buildFeed, discussions, page, PAGE_SIZE, postsWithTag, trendingTags } from "./build";
import { mentions, tagsIn, walletKey } from "./text";
import type { FeedItem, Tab } from "./types";
import { NextRequest } from "next/server";

const ctx = { lang: "en" as const, follows: [] as string[], day: 20787 };
const walk = (tab: Tab, c = ctx) => {
  const all = buildFeed(tab, c), got: FeedItem[] = [];
  for (let cur: number | null = 0; cur !== null;) { const p = page(all, cur); expect(p.items.length).toBeLessThanOrEqual(PAGE_SIZE); got.push(...p.items); cur = p.next; }
  return { all, got };
};
describe("feed", () => {
  it.each(["forYou", "trending"] as const)("%s pages through everything once", (tab) => {
    const { all, got } = walk(tab);
    expect(got).toEqual(all);
    expect(new Set(got.map((x) => x.key)).size).toBe(got.length);
    expect(got.filter((x) => x.type === "post")).toHaveLength(demoPosts.length);
  });
  it("brings court, wallets, tokens and discussions into the first two pages, on any day", () => {
    for (let day = 0; day < 40; day++) {
      const types = new Set(buildFeed("forYou", { ...ctx, day }).slice(0, PAGE_SIZE * 2).map((x) => x.type));
      for (const t of ["court", "wallet", "token", "discussions"] as const) expect(types).toContain(t);
      expect(buildFeed("forYou", { ...ctx, day })[0].type).toBe("post");
    }
  });
  it("changes order from day to day but not within one", () => {
    const keys = (day: number) => buildFeed("forYou", { ...ctx, day }).map((x) => x.key).join();
    expect(keys(1)).toBe(keys(1));
    expect(keys(1)).not.toBe(keys(2));
  });
  it("leads with the reader's language", () => {
    for (const lang of ["en", "id"] as const) {
      const top = buildFeed("forYou", { ...ctx, lang }).flatMap((x) => (x.type === "post" ? [x.post] : [])).slice(0, 8);
      expect(top[0].lang).toBe(lang);
      expect(top.filter((p) => p.lang === lang).length).toBeGreaterThanOrEqual(5);
    }
  });
  it("following shows only followed people and wallets", () => {
    expect(buildFeed("following", ctx)).toEqual([]);
    const got = walk("following", { ...ctx, follows: ["demo_kai", walletKey("demo-stone"), "nobody"] }).got;
    expect(got.filter((x) => x.type === "post").every((x) => x.type === "post" && x.post.author === "demo_kai")).toBe(true);
    expect(got.filter((x) => x.type !== "post").map((x) => x.key)).toEqual(["wallet-demo-stone"]);
    expect(got).toHaveLength(demoPosts.filter((p) => p.author === "demo_kai").length + 1);
    const all = buildFeed("following", { ...ctx, follows: ["demo-x", ...["demo-stone", "demo-sparky", "demo-drift"].map(walletKey)] });
    expect(all).toHaveLength(3);
  });
});
describe("demo feed content", () => {
  it("every reference resolves", () => {
    for (const p of demoPosts) {
      expect(findPerson(p.author)).toBeDefined();
      for (const c of p.comments) expect(findPerson(c.author)).toBeDefined();
      const e = p.embed;
      if (e?.type === "token" || e?.type === "chart") expect(findDemoToken(e.tokenId)).toBeDefined();
      if (e?.type === "wallet") expect(findDemoWallet(e.walletId)).toBeDefined();
      if (e?.type === "versus") expect([findDemoWallet(e.a), findDemoWallet(e.b)]).not.toContain(undefined);
      if (e?.type === "case") expect(findCase(e.caseId)).toBeDefined();
      if (e?.type === "poll") expect(e.votes).toHaveLength(e.options.length);
    }
    for (const c of cases) { expect(findDemoToken(c.tokenId)).toBeDefined(); for (const a of c.arguments) expect(findPerson(a.author)).toBeDefined(); }
  });
  it("only ever names invented tokens", () => {
    const known = new Set(demoTokens.map((t) => t.symbol));
    for (const p of demoPosts) for (const s of [p.text, ...p.comments.map((c) => c.text)]) for (const m of s.matchAll(/\$([A-Z]{2,})/g)) expect(known).toContain(m[1]);
  });
  it("numbers quoted in posts match the demo data", () => {
    const q = findCase("quack-laser")!;
    expect([q.votes.b, q.votes.a]).toEqual([941, 58]);
    expect(findDemoToken("demo-angkot")).toMatchObject({ top10Change30d: 5.8, holders: { top10: 47 } });
    expect(findDemoWallet("demo-whoosh")!.metrics.daysSinceActive).toBe(517);
    expect(findDemoWallet("demo-lantern")!.metrics.medianHoldDays).toBe(131);
    expect(Object.values(findDemoToken("demo-quack")!.checks).filter((x) => x === "fail")).toHaveLength(5);
  });
  it("trends come from the posts themselves", () => {
    for (const { tag, posts } of trendingTags()) expect(postsWithTag(tag)).toHaveLength(posts);
    expect(discussions()[0].comments).toBe(Math.max(...demoPosts.map((p) => p.comments.length)));
  });
});
describe("text", () => {
  it("finds tags and tokens", () => {
    expect(tagsIn("hi #Popcourt, a#no #satu_dua")).toEqual(["popcourt", "satu_dua"]);
    expect(mentions("I like $quackd.", "QUACKD")).toBe(true);
    expect(mentions("$QUACKDX", "QUACKD")).toBe(false);
  });
});
describe("device storage", () => {
  it("survives junk", () => {
    for (const raw of [null, "", "nope", "[]", "null", '{"likes":5,"posts":[1,{}],"comments":{"a":3},"polls":{"x":"y"},"verdicts":{"z":"q"}}'])
      expect(parseSocial(raw)).toMatchObject({ likes: [], posts: [], polls: {}, verdicts: {} });
  });
  it("drops images that are not local data", () => {
    const post = (src: string) => parseSocial(JSON.stringify({ posts: [{ id: "local-1", text: "x", at: "2026-01-01", embed: { type: "photo", src, alt: "" } }] })).posts[0].embed;
    expect(post("https://evil.example/x.png")).toBeUndefined();
    expect(post("data:image/jpeg;base64,AA")).toBeDefined();
  });
});
describe("api", () => {
  const get = (q: string) => GET(new NextRequest(`http://x/api/feed?${q}`));
  it("rejects bad input", () => { for (const q of ["tab=nope", "cursor=-1", "cursor=1.5", "cursor=x", "locale=fr"]) expect(get(q).status).toBe(400); });
  it("returns known ids only", async () => expect((await get("ids=p1,zzz").json()).items).toHaveLength(1));
  it("is empty past the end", async () => expect(await get("tab=forYou&cursor=9999").json()).toEqual({ items: [], next: null }));
});
