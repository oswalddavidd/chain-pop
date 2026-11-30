"use client";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { findPerson } from "@/lib/demo/people";
import { demoTokens } from "@/lib/demo/tokens";
import { ME, type Post } from "@/lib/feed/types";
import { toggle, useSocial } from "@/lib/social";
import { ARCHETYPE_COLOR, Character } from "../Character";

const PATH = {
  like: <path d="M12 20.5S3.5 15 3.5 9A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9c0 6-8.5 11.5-8.5 11.5Z" />,
  comment: <path d="M20.5 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.4a8 8 0 1 1 15-4.1Z" />,
  repost: <path d="M4 9.5 7.5 6 11 9.5M7.5 6.5V15a3 3 0 0 0 3 3H13M20 14.5 16.5 18 13 14.5M16.5 17.5V9a3 3 0 0 0-3-3H11" />,
  save: <path d="M6 4h12v16.5l-6-4.5-6 4.5Z" />,
  share: <path d="M12 15V4M8 7.5 12 3.5l4 4M5 13v6.5h14V13" />,
  photo: <><rect x="3.5" y="5" width="17" height="14" rx="3" /><circle cx="9" cy="10" r="1.8" /><path d="m5 18 5-4 3 2 3-3.5 4 4" /></>,
  chart: <path d="M4 18 9 11l4 4 7-9" />,
  poll: <path d="M5 7h12M5 12h7M5 17h14" />,
  token: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5v9M9 10.5h6" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};
export const Icon = ({ name, filled, size = 21 }: { name: keyof typeof PATH; filled?: boolean; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">{PATH[name]}</svg>
);
export function Avatar({ handle, className = "size-11" }: { handle: string; className?: string }) {
  const who = findPerson(handle)?.archetype ?? "none";
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`} style={{ background: ARCHETYPE_COLOR[who] }}><Character who={who} className="h-[84%] w-[84%]" /></span>;
}
export const profileHref = (handle: string) => (handle === ME ? "/you" : `/u/${handle}`);
export const useName = () => { const t = useTranslations("post"); return (h: string) => (h === ME ? t("you") : h); };

export function FollowButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const t = useTranslations("post"), on = useSocial().follows.includes(id);
  return (
    <button aria-pressed={on} aria-label={t("followName", { name })} onClick={() => toggle("follows", id)}
      className={`min-h-9 shrink-0 rounded-full border-2 px-3.5 text-sm font-bold ${on ? "border-line text-mute" : "border-ink"} ${className}`}>{on ? t("following") : t("follow")}</button>
  );
}
export function useWhen() {
  const l = useLocale(), t = useTranslations("post");
  return ({ ago, at }: Pick<Post, "ago" | "at">) => {
    const m = ago ?? Math.max(0, Math.round((Date.now() - Date.parse(at ?? "")) / 6e4));
    if (!Number.isFinite(m) || m < 1) return t("now");
    const [v, u] = m < 60 ? [m, "minute"] as const : m < 1440 ? [Math.floor(m / 60), "hour"] as const : [Math.floor(m / 1440), "day"] as const;
    return new Intl.NumberFormat(l === "id" ? "id-ID" : "en-US", { style: "unit", unit: u, unitDisplay: "narrow" }).format(v);
  };
}
/** Plain text in, React nodes out: never HTML. Links only to places inside CHAIN POP. */
export function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(/(?<![\p{L}\p{N}_])([#$@])([\p{L}\p{N}_]+)/gu)) {
    const [all, sign, word] = m;
    const href = sign === "#" ? `/topic/${encodeURIComponent(word.toLowerCase())}`
      : sign === "$" ? (() => { const x = demoTokens.find((y) => y.symbol === word.toUpperCase()); return x && `/token/${x.id}`; })()
      : findPerson(word) && `/u/${word}`;
    if (!href) continue;
    out.push(text.slice(last, m.index), <Link key={m.index} href={href} prefetch={false} className="relative z-10 font-bold text-link hover:underline">{all}</Link>);
    last = m.index + all.length;
  }
  return <>{out}{text.slice(last)}</>;
}
