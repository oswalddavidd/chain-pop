"use client";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { TABS, type FeedItem, type Page, type Tab } from "@/lib/feed/types";
import { asPost, useReady, useSocial } from "@/lib/social";
import { Icon } from "./bits";
import { Composer, openComposer } from "./Composer";
import { Item, People } from "./Modules";
import { PostCard } from "./PostCard";

type State = Page & { follow: string };
/** Survives moving to a post and back, so the feed keeps its place. Cleared on reload. */
const memory = new Map<string, State>();
let lastTab: Tab = "forYou";
/** Who you followed when the visit began: For You and Trending use it, so posts never reshuffle under your thumb. */
let startFollows: string | null = null;
type Status = "idle" | "loading" | "error";

export function Feed({ first, hot }: { first: Page; hot: React.ReactNode }) {
  const t = useTranslations("feed"), c = useTranslations("compose"), locale = useLocale(), ready = useReady(), social = useSocial();
  const [tab, setTab] = useState<Tab>(lastTab), [away, setAway] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  // The shortcut button appears only once the composer has scrolled off.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    if (top.current) io.observe(top.current);
    return () => io.disconnect();
  }, []);
  return (
    <>
      <h1 className="sr-only">{t("title")}</h1>
      <div role="group" aria-label={t("tabs")} className="sticky top-0 z-30 -mx-4 grid grid-cols-3 gap-1 bg-bg px-4 py-2 sm:mx-0 sm:px-0">
        {TABS.map((k) => <button key={k} aria-pressed={k === tab} onClick={() => { lastTab = k; setTab(k); if (scrollY > 200) scrollTo({ top: 0 }); }} className={`min-h-11 rounded-full px-2 font-display text-[15px] ${k === tab ? "bg-pink text-dk" : "text-mute hover:bg-panel"}`}>{t(`tab.${k}`)}</button>)}
      </div>
      <div className="mt-2 grid grid-cols-1 gap-4"><div ref={top}><Composer /></div>
        {tab === "trending" && hot}
        {ready && tab === "forYou" && social.posts.slice(0, 3).map((p) => <PostCard key={p.id} post={asPost(p)} />)}
        <Stream key={`${locale}:${tab}`} tab={tab} first={tab === "forYou" ? first : null} follow={social.follows} ready={ready} />
      </div>
      {away && <button onClick={openComposer} aria-label={c("new")} className="arrive on-color fixed right-4 bottom-[calc(76px+env(safe-area-inset-bottom))] z-40 grid size-15 place-items-center rounded-full border-3 border-dk bg-lemon text-dk active:scale-90 lg:hidden"><Icon name="plus" size={28} /></button>}
    </>
  );
}

function Stream({ tab, first, follow, ready }: { tab: Tab; first: Page | null; follow: string[]; ready: boolean }) {
  const t = useTranslations("feed"), locale = useLocale(), key = `${locale}:${tab}`;
  const [state, setState] = useState<State | null>(() => memory.get(key) ?? (first && { ...first, follow: "" }));
  const [status, setStatus] = useState<Status>("idle");
  const end = useRef<HTMLDivElement>(null), abort = useRef<AbortController>(null);
  // Following refreshes when you follow someone.
  const followKey = [...follow].sort().join(",");
  const want = !ready ? null : tab === "following" ? followKey : (startFollows ??= followKey);
  const stale = want !== null && state?.follow !== want;

  const load = useCallback(async (cursor: number, withFollow: string, prev: FeedItem[]) => {
    abort.current?.abort();
    const ac = (abort.current = new AbortController());
    setStatus("loading");
    try {
      const r = await fetch(`/api/feed?${new URLSearchParams({ tab, locale, cursor: String(cursor), follow: withFollow })}`, { signal: ac.signal });
      if (!r.ok) throw new Error(String(r.status));
      const p = (await r.json()) as Page, seen = new Set(prev.map((x) => x.key));
      const next: State = { items: [...prev, ...p.items.filter((x) => !seen.has(x.key))], next: p.next, follow: withFollow };
      memory.set(key, next); setState(next); setStatus("idle");
    } catch { if (!ac.signal.aborted) setStatus("error"); }
  }, [tab, locale, key]);

  useEffect(() => { if (stale) void load(0, want!, []); }, [stale, want, load]);
  useEffect(() => () => abort.current?.abort(), []);
  const more = useCallback(() => { if (state && state.next !== null && status === "idle") void load(state.next, state.follow, state.items); }, [state, status, load]);
  useEffect(() => {
    const el = end.current;
    if (!el || !ready) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) more(); }, { rootMargin: "700px" });
    io.observe(el);
    return () => io.disconnect();
  }, [more, ready]);

  const empty = state && !stale && state.items.length === 0;
  return (
    <>
      <ul className="grid grid-cols-1 gap-4">{state?.items.map((x) => <li key={x.key} className={`feed-item ${x.type === "people" || x.type === "discussions" ? "xl:hidden" : ""}`}><Item item={x} /></li>)}</ul>
      {empty && <><p className="rounded-[28px] bg-panel p-6 text-lg font-semibold">{t("followEmpty")}</p><People /></>}
      <div ref={end} className="min-h-14 py-3 text-center text-mute" aria-live="polite">
        {status === "error" ? <><p className="mb-3">{t("error")}</p><button className="btn btn-line" onClick={() => (state && !stale && state.next !== null ? load(state.next, state.follow, state.items) : load(0, want ?? "", []))}>{t("retry")}</button></>
          : status === "loading" || !state ? t("loading")
          : state.next !== null ? <button className="btn btn-line" onClick={more}>{t("more")}</button>
          : !empty ? <p>{t("end")}</p> : null}
      </div>
    </>
  );
}
export function HotStrip({ tags, tokens }: { tags: { tag: string; posts: number }[]; tokens: { id: string; symbol: string; posts: number }[] }) {
  const t = useTranslations("feed");
  return (
    <section aria-label={t("hot")}>
      <h2 className="mb-2 text-lg">{t("hot")}</h2>
      <ul className="flex flex-wrap gap-2">
        {tags.map((x, i) => <li key={x.tag}><Link href={`/topic/${x.tag}`} className="on-color flex min-h-11 items-center gap-2 rounded-full px-4 font-bold text-dk" style={{ background: ["#ff79b4", "#ffd84d", "#6ccbf7", "#6fdcab", "#9db4ff"][i % 5] }}>#{x.tag}<span className="text-sm font-medium">{t("postCount", { n: x.posts })}</span></Link></li>)}
        {tokens.map((x) => <li key={x.id}><Link href={`/token/${x.id}`} className="flex min-h-11 items-center gap-2 rounded-full border-2 border-line px-4 font-bold">${x.symbol}<span className="text-sm font-medium text-mute">{t("postCount", { n: x.posts })}</span></Link></li>)}
      </ul>
    </section>
  );
}
