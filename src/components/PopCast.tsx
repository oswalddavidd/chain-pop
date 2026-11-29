"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ARCHETYPES } from "@/lib/wallet/classify";
import { ARCHETYPE_COLOR, Character } from "./Character";

const SPOT = ["left-[2%] top-[6%] w-[42%]", "left-[50%] top-0 w-[34%]", "left-[34%] top-[36%] w-[38%]", "left-0 top-[58%] w-[33%]", "left-[66%] top-[50%] w-[32%]"];
/** The home toy: pop a bubble, meet the character's line. */
export function PopCast() {
  const t = useTranslations("archetype"), h = useTranslations("home");
  const [last, setLast] = useState<(typeof ARCHETYPES)[number] | null>(null);
  const [n, setN] = useState<Record<string, number>>({});
  return (
    <div>
      <div className="relative mx-auto aspect-[1/.95] w-full max-w-[430px]">
        {ARCHETYPES.map((a, i) => (
          <button key={`${a}${n[a] ?? 0}`} aria-label={t(`${a}.name`)} onClick={() => { setLast(a); setN((x) => ({ ...x, [a]: (x[a] ?? 0) + 1 })); }}
            className={`bubble arrive absolute border-3 border-dk ${SPOT[i]}`} style={{ background: ARCHETYPE_COLOR[a], animationDelay: last ? "0ms" : `${i * 70}ms` }}>
            <Character who={a} className="absolute inset-[14%] h-[72%] w-[72%]" />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mx-auto mt-3 min-h-[3.2em] max-w-[430px] text-center font-semibold">
        {last ? <><span className="font-display font-normal">{t(`${last}.name`)}.</span> {t(`${last}.line`)}</> : h("popHint")}
      </p>
    </div>
  );
}
