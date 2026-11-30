"use client";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { findCase } from "@/lib/demo/cases";
import { people, ranked } from "@/lib/demo/people";
import { CHECKS, findDemoToken } from "@/lib/demo/tokens";
import { findDemoWallet } from "@/lib/demo/wallets";
import { walletKey } from "@/lib/feed/text";
import type { DiscussionRef, FeedItem } from "@/lib/feed/types";
import { num } from "@/lib/format";
import { classify } from "@/lib/wallet/classify";
import { useSocial } from "@/lib/social";
import { ARCHETYPE_COLOR, Character } from "../Character";
import { TokenMark } from "../TokenMark";
import { FactChip } from "../Truth";
import { Vote } from "../Vote";
import { Avatar, FollowButton, useName } from "./bits";
import { PostCard } from "./PostCard";
import { CaseCard } from "./Verdict";

export function WalletFind({ id }: { id: string }) {
  const t = useTranslations("feed"), ar = useTranslations("archetype"), d = useTranslations("truth"), l = useLocale(), w = findDemoWallet(id);
  if (!w) return null;
  const m = w.metrics, c = classify(m);
  if (c.kind !== "match") return null;
  const who = c.archetype, n = (v: number) => num(v, l);
  const line = who === "ghost" ? t("find.ghost", { n: n(m.daysSinceActive), swaps: n(m.totalSwaps) }) : who === "degen" ? t("find.degen", { n: n(m.swaps30d), perDay: n(Math.round(m.swaps30d / 30)) })
    : who === "diamond" ? t("find.diamond", { n: n(m.maxHoldDays!), median: n(m.medianHoldDays!) }) : who === "whale" ? t("find.whale", { n: n(m.swaps30d) }) : t("find.swing", { n: n(m.repeatRoundTrips) });
  return (
    <section aria-label={t("walletFind")} className="on-color relative overflow-hidden rounded-[28px] p-5 text-dk" style={{ background: ARCHETYPE_COLOR[who] }}>
      <div className="flex items-center gap-2 text-sm"><span className="font-display text-base">{t("walletFind")}</span><span className="rounded-full bg-dk px-2.5 font-bold text-lemon">{d("demo")}</span></div>
      <div className="mt-2 flex items-center gap-4"><Character who={who} className="h-28 w-28 shrink-0 sm:h-36 sm:w-36" /><div className="min-w-0"><h2 className="text-2xl">{ar(`${who}.name`)}</h2><p className="font-semibold">{w.name}</p></div></div>
      <p className="mt-2 text-lg leading-snug font-semibold">{line}</p>
      <div className="mt-4 flex flex-wrap gap-2"><Link href={`/wallet/${id}`} className="btn bg-dk text-white">{t("meet")}</Link><Link href={`/versus/${id}`} className="btn btn-line">{t("duel")}</Link><FollowButton id={walletKey(id)} name={w.name} className="min-h-[46px] border-dk! text-dk! " /></div>
    </section>
  );
}
export function TokenSpot({ id }: { id: string }) {
  const t = useTranslations("feed"), k = useTranslations("check"), r = useTranslations("token"), x = findDemoToken(id);
  if (!x) return null;
  const bad = CHECKS.find((c) => x.checks[c] === "fail") ?? CHECKS.find((c) => x.checks[c] === "warn"), res = bad && (x.checks[bad] as "fail" | "warn");
  return (
    <section aria-label={t("token")} className="rounded-[28px] border-3 p-4 sm:p-5" style={{ borderColor: x.hue }}>
      <div className="flex items-center gap-2"><span className="font-display">{t("token")}</span><FactChip fact={x.facts.price} /></div>
      <Link href={`/token/${id}`} className="mt-3 flex items-center gap-3 hover:underline"><TokenMark token={x} className="size-14 text-2xl" /><span><span className="block font-display text-xl leading-tight">{x.name}</span><span className="text-mute">${x.symbol}</span></span></Link>
      <p className="mt-3 text-sm font-semibold text-mute">{t("spot")}</p>
      <p className="text-lg leading-snug">{bad && res ? <><b>{k(`${bad}.name`)}: {r(`result.${res}`)}.</b> {k(`${bad}.${res}`)}</> : t("noFlags")}</p>
      <div className="my-4"><Link href={`/token/${id}`} className="btn btn-line">{t("investigate")}</Link></div>
      <Vote id={id} symbol={`$${x.symbol}`} base={x.votes} />
    </section>
  );
}
export function Discussions({ posts, className = "" }: { posts: DiscussionRef[]; className?: string }) {
  const t = useTranslations("feed"), name = useName(), mine = useSocial().comments;
  return (
    <section aria-label={t("discussions")} className={`rounded-[28px] bg-panel p-5 ${className}`}>
      <h2 className="text-lg">{t("discussions")}</h2>
      <ul className="mt-2">{posts.map((p) => <li key={p.id} className="border-t border-line first:border-0"><Link href={`/post/${p.id}`} className="flex gap-3 py-3 hover:underline"><Avatar handle={p.author} className="size-9" /><span className="min-w-0"><span className="line-clamp-2 font-semibold" lang={p.lang}>{p.text}</span><span className="text-sm text-mute">{name(p.author)}, {t("comments", { n: p.comments + (mine[p.id]?.length ?? 0) })}</span></span></Link></li>)}</ul>
    </section>
  );
}
export function People({ className = "" }: { className?: string }) {
  const t = useTranslations("feed"), a = useTranslations("archetype");
  return (
    <section aria-label={t("people")} className={`rounded-[28px] bg-panel p-5 ${className}`}>
      <h2 className="text-lg">{t("people")}</h2>
      <ul className="mt-2">{people.slice(0, 5).map((p) => <li key={p.handle} className="flex items-center gap-3 py-2"><Link href={`/u/${p.handle}`} className="flex min-w-0 flex-1 items-center gap-3"><Avatar handle={p.handle} /><span className="min-w-0"><span className="block truncate font-bold hover:underline">{p.handle}</span><span className="block truncate text-sm text-mute">{a(`${p.archetype}.name`)}</span></span></Link><FollowButton id={p.handle} name={p.handle} /></li>)}</ul>
    </section>
  );
}
export function MostActive() {
  const t = useTranslations("feed");
  return (
    <section aria-label={t("active")} className="rounded-[28px] bg-panel p-5">
      <h2 className="text-lg">{t("active")}</h2>
      <ol className="mt-2">{ranked().slice(0, 3).map((p, i) => <li key={p.handle}><Link href={`/u/${p.handle}`} className="flex items-center gap-3 py-2 font-bold hover:underline"><span className="w-5 font-display">{i + 1}</span><Avatar handle={p.handle} className="size-9" /><span className="truncate">{p.handle}</span></Link></li>)}</ol>
      <Link href="/leaderboard" className="mt-1 inline-flex min-h-11 items-center font-bold underline">{t("seeRanks")}</Link>
    </section>
  );
}
export function Item({ item }: { item: FeedItem }) {
  switch (item.type) {
    case "post": return <PostCard post={item.post} />;
    case "court": { const c = findCase(item.caseId); return c ? <CaseCard c={c} /> : null; }
    case "wallet": return <WalletFind id={item.walletId} />;
    case "token": return <TokenSpot id={item.tokenId} />;
    case "discussions": return <Discussions posts={item.posts} />;
    case "people": return <People />;
  }
}
