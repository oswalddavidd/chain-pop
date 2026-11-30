"use client";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useLayoutEffect, useSyncExternalStore } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const ICON = {
  home: <><circle cx="9" cy="10" r="6" /><circle cx="18" cy="17" r="3.5" /></>,
  discover: <><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4 4" /></>,
  court: <><circle cx="8" cy="12" r="5.5" /><circle cx="17" cy="12" r="4.5" /></>,
  wallet: <><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" /><circle cx="12" cy="12" r="3" /></>,
  you: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 4-7 8-7s7 2 8 7" /></>,
};
const TABS = [["home", "/"], ["discover", "/discover"], ["court", "/court"], ["wallet", "/wallet"], ["you", "/you"]] as const;
/** Pages without their own tab light up the tab they belong to. */
const OWNER: Record<string, string> = { post: "/", u: "/", topic: "/discover", token: "/discover", leaderboard: "/discover", versus: "/wallet" };

function Nav({ className, bottom }: { className: string; bottom?: boolean }) {
  const t = useTranslations("nav"), p = usePathname();
  return (
    <nav aria-label={t("main")} className={className}>
      {TABS.map(([k, href]) => {
        const root = p.split("/")[1] ?? "", on = (OWNER[root] ?? `/${root}`) === href;
        return (
          <Link key={k} href={href} aria-current={on ? "page" : undefined}
            className={bottom ? `flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-[12px] font-semibold whitespace-nowrap ${on ? "text-ink" : "text-mute"}` : `rounded-full px-4 py-2 font-semibold ${on ? "bg-raised" : "text-mute hover:text-ink"}`}>
            {bottom && <svg viewBox="0 0 24 24" width="23" height="23" fill={on ? "#ff79b4" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[k]}</svg>}
            {t(k)}
          </Link>
        );
      })}
    </nav>
  );
}
function LangSwitch() {
  const t = useTranslations("lang"), cur = useLocale(), p = usePathname(), q = useSearchParams().toString();
  return (
    <div role="group" aria-label={t("label")} className="flex rounded-full border-2 border-line">
      {routing.locales.map((l) => (
        <Link key={l} href={q ? `${p}?${q}` : p} locale={l} lang={l} scroll={false} aria-current={l === cur ? "true" : undefined}
          className={`grid min-h-10 min-w-11 place-items-center rounded-full text-sm font-bold ${l === cur ? "bg-ink text-bg" : "text-mute"}`}>{l.toUpperCase()}</Link>
      ))}
    </div>
  );
}
const themeSub = (f: () => void) => { const o = new MutationObserver(f); o.observe(document.documentElement, { attributeFilter: ["data-theme"] }); return () => o.disconnect(); };
function ThemeToggle() {
  const t = useTranslations("theme");
  const light = useSyncExternalStore(themeSub, () => document.documentElement.dataset.theme === "light", () => false);
  return (
    <button aria-label={light ? t("toDark") : t("toLight")} title={light ? t("toDark") : t("toLight")} className="grid size-11 place-items-center rounded-full border-2 border-line"
      onClick={() => { const n = light ? "dark" : "light"; document.documentElement.dataset.theme = n; try { localStorage.setItem("chainpop.theme", n); } catch { /* not saved */ } }}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{light ? <path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10Z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" /></>}</svg>
    </button>
  );
}
/** Switching language re-renders <html> from the server, so put the saved theme back. */
function useSavedTheme() {
  const locale = useLocale();
  useLayoutEffect(() => {
    try { if (localStorage.getItem("chainpop.theme") === "light") document.documentElement.dataset.theme = "light"; } catch { /* storage blocked */ }
  }, [locale]);
}
export function Header() {
  useSavedTheme();
  const n = useTranslations("nav"), t = useTranslations();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-lemon focus:p-3 focus:text-dk">{n("skip")}</a>
      <p className="bg-lemon px-4 py-1.5 text-center text-sm font-semibold text-dk">{t("demoBar")}</p>
      <header className="mx-auto flex w-full max-w-[1280px] px-4 items-center gap-3 py-3">
        <Link href="/" className="font-display text-xl whitespace-nowrap">CHAIN <span className="inline-block -rotate-3 rounded-full bg-pink px-2.5 text-dk">POP</span></Link>
        <Nav className="ml-4 hidden gap-1 lg:flex" />
        <div className="ml-auto flex items-center gap-2"><Suspense fallback={null}><LangSwitch /></Suspense><ThemeToggle /></div>
      </header>
    </>
  );
}
export const TabBar = () => <Nav bottom className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] lg:hidden" />;
