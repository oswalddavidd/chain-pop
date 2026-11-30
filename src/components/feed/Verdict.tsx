"use client";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Case, Side } from "@/lib/demo/cases";
import type { Lang } from "@/lib/feed/types";
import { num } from "@/lib/format";
import { castVerdict, useSocial } from "@/lib/social";

const SIDES = ["a", "b"] as const;
/** Two bubbles push against each other. The tally stays hidden until you vote. */
export function Verdict({ c }: { c: Case }) {
  const t = useTranslations("court"), l = useLocale() as Lang, mine = useSocial().verdicts[c.id];
  const [editing, setEditing] = useState(false);
  const counted = c.open ? mine : undefined;
  const n: Record<Side, number> = { a: c.votes.a + (counted === "a" ? 1 : 0), b: c.votes.b + (counted === "b" ? 1 : 0) };
  const total = n.a + n.b, pa = Math.round((n.a / total) * 100), pct = { a: pa, b: 100 - pa };
  const show = !c.open || (mine && !editing);
  return show ? (
    <div className="arrive relative z-10" aria-live="polite">
      <div className="flex h-36 items-center justify-center">
        {SIDES.map((s) => <div key={s} className="bubble -mx-1 flex flex-col items-center justify-center border-3 border-dk text-center" style={{ background: s === "a" ? "#fff" : "#d9c4ff", width: Math.max(72, 140 * Math.sqrt(n[s] / Math.max(n.a, n.b))) }}><span className="font-display text-xl leading-none">{pct[s]}%</span></div>)}
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-3 text-center font-bold">{SIDES.map((s) => <div key={s}><dt className="inline">{c.side[s][l]}</dt> <dd className="tnum inline font-medium">{num(n[s], l)}</dd></div>)}</dl>
      <p className="mt-2 text-center text-sm font-medium">{c.open ? `${t("yours", { side: c.side[mine!][l] })}. ${t("total", { n: num(total, l) })}` : t("closedTotal", { n: num(total, l) })}</p>
      {c.open && <button className="mx-auto mt-1 block min-h-11 px-3 text-sm font-bold underline" onClick={() => setEditing(true)}>{t("change")}</button>}
    </div>
  ) : (
    <div className="relative z-10">
      <div role="group" aria-label={t("ask")} className="grid grid-cols-2 gap-2">
        {SIDES.map((s) => <button key={s} onClick={() => { castVerdict(c.id, s); setEditing(false); }} className="min-h-16 rounded-3xl border-3 border-dk px-2 py-2 text-center leading-tight font-bold transition-transform hover:-translate-y-0.5 active:scale-95" style={{ background: s === "a" ? "#fff" : "#d9c4ff" }}>{c.side[s][l]}</button>)}
      </div>
      <p className="mt-2 text-center text-sm font-medium">{t("hidden")}</p>
    </div>
  );
}
export function CaseCard({ c, quiet, link = true }: { c: Case; quiet?: boolean; link?: boolean }) {
  const t = useTranslations("court"), d = useTranslations("truth"), l = useLocale() as Lang;
  return (
    <section aria-label={c.question[l]} className="on-color rounded-[28px] p-5 text-dk" style={{ background: c.hue }}>
      <div className="flex flex-wrap items-center gap-2 text-sm font-bold">{!quiet && <span className="font-display text-base font-normal">{t("title")}</span>}<span className="rounded-full bg-dk px-2.5 text-white">{c.open ? t("closes", { n: c.hoursLeft }) : t("isClosed")}</span><span className="rounded-full bg-dk px-2.5 text-lemon">{d("demo")}</span></div>
      <h2 className="mt-3 mb-4 text-2xl leading-tight">{c.question[l]}</h2>
      <Verdict c={c} />
      {link && <div className="mt-3 text-center"><Link href={`/court/${c.id}`} className="relative z-10 inline-flex min-h-11 items-center font-bold underline">{t("see")}</Link></div>}
    </section>
  );
}
