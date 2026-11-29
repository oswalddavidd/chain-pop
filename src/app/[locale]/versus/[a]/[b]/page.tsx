import { useTranslations, useLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { use } from "react";
import { ARCHETYPE_COLOR, Character } from "@/components/Character";
import { useDuration } from "@/components/duration";
import { Share } from "@/components/Share";
import { SourceLine } from "@/components/Truth";
import { Link } from "@/i18n/navigation";
import { findDemoWallet } from "@/lib/demo/wallets";
import { demoFact } from "@/lib/facts";
import { num } from "@/lib/format";
import { classify, faceOff } from "@/lib/wallet/classify";
export default function Versus({ params }: { params: Promise<{ locale: string; a: string; b: string }> }) {
  const p = use(params);
  setRequestLocale(p.locale);
  const A = findDemoWallet(p.a), B = findDemoWallet(p.b);
  if (!A || !B || A === B) notFound();
  const t = useTranslations("versus"), n = useTranslations("archetype"), s = useTranslations("share"), u = useTranslations("truth"), l = useLocale(), dur = useDuration();
  const f = faceOff(A.metrics, B.metrics), win = f.winner === "a" ? A : f.winner === "b" ? B : null;
  return (
    <div className="wrap mt-6 max-w-3xl">
      <div className="relative grid grid-cols-2 gap-2">
        {[A, B].map((w) => { const c = classify(w.metrics), who = c.kind === "match" ? c.archetype : "none"; return (
          <Link key={w.id} href={`/wallet/${w.id}`} className={`on-color flex flex-col items-center rounded-[28px] p-4 text-center text-dk ${win && win !== w ? "opacity-80" : ""}`} style={{ background: ARCHETYPE_COLOR[who] }}><Character who={who} className="h-28 w-28 sm:h-40 sm:w-40" /><span className="mt-2 font-display sm:text-xl">{n(`${who}.name`)}</span><span className="mt-1 text-sm font-semibold">{w.name}</span></Link>); })}
        <span className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-bg bg-lemon font-display text-dk">{t("vs")}</span>
      </div>
      <h1 className="mt-6 text-center text-3xl">{win ? t("wins", { name: win.name, a: Math.max(f.aWins, f.bWins), b: Math.min(f.aWins, f.bWins) }) : t("draw")}</h1>
      <ul className="mt-6 grid gap-2">
        {f.rounds.map((r) => { const v = (x: number | null) => x === null ? u("unknown") : r.round === "pace" || r.round === "range" ? num(x, l) : dur(x); return (
          <li key={r.round} className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-panel p-3 sm:p-4"><span className={`tnum whitespace-nowrap sm:text-lg ${r.winner === "a" ? "font-bold" : "text-mute"}`}>{r.winner === "a" && "★ "}{v(r.a)}</span><span className="text-center"><span className="block font-display">{t(`round.${r.round}`)}</span><span className="text-sm text-mute">{t(`roundRule.${r.round}`)}</span></span><span className={`tnum text-right whitespace-nowrap sm:text-lg ${r.winner === "b" ? "font-bold" : "text-mute"}`}>{v(r.b)}{r.winner === "b" && " ★"}</span></li>); })}
      </ul>
      <SourceLine fact={demoFact(0)} /><p className="mt-1 mb-5 text-sm text-mute">{t("note")}</p>
      <Share text={s("versusText")} path={`/${p.locale}/versus/${A.id}/${B.id}`} />
    </div>
  );
}
