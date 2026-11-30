import { cases } from "../demo/cases";
import { people } from "../demo/people";
import { demoPosts } from "../demo/posts";
import { demoTokens } from "../demo/tokens";
import { demoWallets } from "../demo/wallets";
import { mentions, tagsIn, walletKey } from "./text";
import type { DiscussionRef, FeedItem, Lang, Page, Post, Tab } from "./types";

export const PAGE_SIZE = 8;

export type FeedContext = { lang: Lang; follows: string[]; day: number };

/** Comments and reposts count for more than likes; older posts fade. Nothing here is paid for. */
export const heat = (p: Post) => (p.likes + p.comments.length * 30 + p.reposts * 3) / Math.pow((p.ago ?? 0) / 60 + 2, 0.9);
/** Small daily shuffle, the same for everyone, so the order is not identical every visit. */
function jitter(id: string, day: number) {
  let h = day * 2654435761;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return 0.8 + ((h >>> 0) / 4294967296) * 0.4;
}
export const byHeat = (posts: Post[]) => [...posts].sort((a, b) => heat(b) - heat(a));

/** Never two posts in a row from one person while someone else is waiting. */
function spread(posts: Post[]) {
  const rest = [...posts], out: Post[] = [];
  while (rest.length) {
    const i = rest.findIndex((p) => p.author !== out.at(-1)?.author);
    out.push(...rest.splice(Math.max(0, i), 1));
  }
  return out;
}
const item = (post: Post): FeedItem => ({ key: post.id, type: "post", post });
const rotate = <T,>(xs: T[], by: number) => xs.map((_, i) => xs[(i + by) % xs.length]);

export const discussions = (limit = 4, lang?: Lang): DiscussionRef[] =>
  [...demoPosts].sort((a, b) => Number(b.lang === lang) - Number(a.lang === lang) || b.comments.length - a.comments.length || heat(b) - heat(a)).slice(0, limit)
    .map(({ id, author, text, lang, comments }) => ({ id, author, text, lang, comments: comments.length }));
export function trendingTags(limit = 6) {
  const n = new Map<string, number>();
  for (const p of demoPosts) for (const t of new Set(tagsIn(p.text))) n.set(t, (n.get(t) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit).map(([tag, posts]) => ({ tag, posts }));
}
export function trendingTokens(limit = 4) {
  return demoTokens.map((t) => ({ id: t.id, symbol: t.symbol, posts: postsAboutToken(t.id).length })).sort((a, b) => b.posts - a.posts).slice(0, limit);
}
export function postsAboutToken(id: string) {
  const t = demoTokens.find((x) => x.id === id);
  return t ? byHeat(demoPosts.filter((p) => mentions(p.text, t.symbol) || (p.embed && "tokenId" in p.embed && p.embed.tokenId === id))) : [];
}
export function postsAboutWallet(id: string) {
  const who = people.find((x) => x.walletId === id)?.handle;
  return byHeat(demoPosts.filter((p) => p.author === who || (p.embed?.type === "wallet" && p.embed.walletId === id) || (p.embed?.type === "versus" && [p.embed.a, p.embed.b].includes(id))));
}
export const postsWithTag = (tag: string) => byHeat(demoPosts.filter((p) => tagsIn(p.text).includes(tag.toLowerCase())));

/** Wallet Pop, Token Pop and Pop Court live between posts, with no repeats. */
function modules(day: number, lang: Lang): FeedItem[] {
  const c = rotate(cases.filter((x) => x.open), day).map((x): FeedItem => ({ key: `court-${x.id}`, type: "court", caseId: x.id }));
  const w = rotate(demoWallets.filter((x) => x.metrics.totalSwaps >= 10), day).map((x): FeedItem => ({ key: `wallet-${x.id}`, type: "wallet", walletId: x.id }));
  const t = rotate(demoTokens, day).map((x): FeedItem => ({ key: `token-${x.id}`, type: "token", tokenId: x.id }));
  const out: FeedItem[] = [c[0], w[0], { key: "discussions", type: "discussions", posts: discussions(4, lang) }, t[0], { key: "people", type: "people" }];
  for (let i = 1; i < Math.max(c.length, w.length, t.length); i++) for (const x of [c[i], w[i], t[i]]) if (x) out.push(x);
  return out;
}
function weave(posts: Post[], extra: FeedItem[], every = 2): FeedItem[] {
  const out: FeedItem[] = [], q = [...extra];
  posts.forEach((p, i) => { out.push(item(p)); if ((i + 1) % every === 0 && q.length) out.push(q.shift()!); });
  return out;
}

export function buildFeed(tab: Tab, { lang, follows, day }: FeedContext): FeedItem[] {
  if (tab === "following") {
    const posts = demoPosts.filter((p) => follows.includes(p.author)).sort((a, b) => a.ago! - b.ago!);
    const wallets = demoWallets.filter((w) => follows.includes(walletKey(w.id))).map((w): FeedItem => ({ key: `wallet-${w.id}`, type: "wallet", walletId: w.id }));
    return posts.length ? [...wallets.slice(0, 1), ...weave(posts, wallets.slice(1)), ...wallets.slice(1 + Math.floor(posts.length / 2))] : wallets;
  }
  if (tab === "trending") return weave(spread(byHeat(demoPosts)), modules(day, lang).filter((m) => m.type === "token" || m.type === "discussions"), 4);
  const score = (p: Post) => heat(p) * jitter(p.id, day) * (p.lang === lang ? 2.6 : 1) * (follows.includes(p.author) ? 1.6 : 1);
  const s = new Map(demoPosts.map((p) => [p.id, score(p)]));
  return weave(spread([...demoPosts].sort((a, b) => s.get(b.id)! - s.get(a.id)!)), modules(day, lang));
}
export function page(items: FeedItem[], cursor: number): Page {
  const next = cursor + PAGE_SIZE;
  return { items: items.slice(cursor, next), next: next < items.length ? next : null };
}
export const today = () => Math.floor(Date.now() / 864e5);
