"use client";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Avatar, FollowButton } from "@/components/feed/bits";
import { PostCard } from "@/components/feed/PostCard";
import { TokenMark } from "@/components/TokenMark";
import { Link } from "@/i18n/navigation";
import { findPerson } from "@/lib/demo/people";
import { findDemoToken } from "@/lib/demo/tokens";
import { findDemoWallet } from "@/lib/demo/wallets";
import { ME, type Page, type Post } from "@/lib/feed/types";
import { day } from "@/lib/format";
import { asPost, useSocial } from "@/lib/social";
import { clearVotes, useVotes } from "@/lib/votes";

const TABS = ["posts", "reposts", "saved", "following", "votes"] as const;
type Tab = (typeof TABS)[number];

function ById({ ids, own, empty }: { ids: string[]; own: Post[]; empty: React.ReactNode }) {
  const f = useTranslations("feed");
  const [got, setGot] = useState<Record<string, Post>>({}), [failed, setFailed] = useState(false), [asked, setAsked] = useState<string | null>(null);
  const need = ids.filter((x) => !x.startsWith("local-") && !got[x]).join(",");
  useEffect(() => {
    if (!need || asked === need) return;
    const ac = new AbortController();
    fetch(`/api/feed?ids=${encodeURIComponent(need)}`, { signal: ac.signal }).then((r) => { if (!r.ok) throw new Error(); return r.json() as Promise<Page>; })
      .then((p) => { setGot((g) => ({ ...g, ...Object.fromEntries(p.items.flatMap((x) => (x.type === "post" ? [[x.post.id, x.post]] : []))) })); setAsked(need); })
      .catch(() => { if (!ac.signal.aborted) { setFailed(true); setAsked(need); } });
    return () => ac.abort();
  }, [need, asked]);
  const posts = ids.flatMap((id) => own.find((p) => p.id === id) ?? got[id] ?? []);
  if (failed && need) return <div><p className="mb-3">{f("error")}</p><button className="btn btn-line" onClick={() => { setFailed(false); setAsked(null); }}>{f("retry")}</button></div>;
  if (need && asked !== need) return <p className="text-mute">{f("loading")}</p>;
  return posts.length ? <ul className="grid grid-cols-1 gap-4">{posts.map((p) => <li key={p.id}><PostCard post={p} /></li>)}</ul> : empty;
}
export default function You() {
  const t = useTranslations("you"), v = useTranslations("vote"), l = useLocale(), votes = useVotes(), s = useSocial();
  const [tab, setTab] = useState<Tab>("posts");
  const rows = Object.entries(votes).flatMap(([id, x]) => { const token = findDemoToken(id); return token ? [{ token, ...x }] : []; }).sort((a, b) => b.at.localeCompare(a.at));
  const own = s.posts.map(asPost);
  const none = (text: string, href = "/", cta = t("goFeed")) => <div className="rounded-[28px] bg-panel p-6"><p className="mb-4 text-lg font-semibold">{text}</p><Link href={href} className="btn btn-pink">{cta}</Link></div>;
  const follows = s.follows.flatMap((id) => { const w = id.startsWith("wallet:") ? findDemoWallet(id.slice(7)) : undefined; return w ? [{ id, name: w.name, href: `/wallet/${w.id}`, handle: "" }] : findPerson(id) ? [{ id, name: id, href: `/u/${id}`, handle: id }] : []; });
  return (
    <div className="mx-auto mt-6 w-full max-w-[640px] px-4">
      <div className="flex items-center gap-4"><Avatar handle={ME} className="size-20" /><h1 className="text-4xl">{t("title")}</h1></div>
      <p className="mt-3 mb-5 text-mute">{t("lead")}</p>
      <div role="group" aria-label={t("title")} className="mb-5 flex flex-wrap gap-1">{TABS.map((k) => <button key={k} aria-pressed={k === tab} onClick={() => setTab(k)} className={`min-h-11 rounded-full px-4 font-bold ${k === tab ? "bg-pink text-dk" : "text-mute hover:bg-panel"}`}>{t(`tab.${k}`)}</button>)}</div>
      {tab === "posts" && (own.length ? <ul className="grid grid-cols-1 gap-4">{own.map((x) => <li key={x.id}><PostCard post={x} /></li>)}</ul> : none(t("none.posts")))}
      {tab === "reposts" && <ById key="r" ids={s.reposts} own={own} empty={none(t("none.reposts"))} />}
      {tab === "saved" && <ById key="b" ids={s.bookmarks} own={own} empty={none(t("none.saved"))} />}
      {tab === "following" && (follows.length ? <ul className="grid gap-2">{follows.map((x) => <li key={x.id} className="flex items-center gap-3 rounded-3xl bg-panel p-4"><Link href={x.href} className="flex min-w-0 flex-1 items-center gap-3 font-bold hover:underline"><Avatar handle={x.handle} /><span className="truncate">{x.name}</span></Link><FollowButton id={x.id} name={x.name} /></li>)}</ul> : none(t("none.following")))}
      {tab === "votes" && (rows.length === 0 ? none(t("empty"), "/discover", t("emptyCta")) : <>
        <ul className="grid gap-2">{rows.map((r) => <li key={r.token.id}><Link href={`/token/${r.token.id}`} className="flex items-center gap-3 rounded-2xl bg-panel p-4 hover:bg-raised"><TokenMark token={r.token} /><span><span className="block font-bold">{r.token.name}</span><span className="text-sm text-mute">{day(r.at, l)}</span></span><span className="ml-auto rounded-full px-4 py-1 font-display text-dk" style={{ background: r.choice === "pop" ? "#6fdcab" : "#ffd84d" }}>{v(r.choice)}</span></Link></li>)}</ul>
        <button className="btn btn-line mt-5" onClick={clearVotes}>{t("clear")}</button></>)}
    </div>
  );
}
