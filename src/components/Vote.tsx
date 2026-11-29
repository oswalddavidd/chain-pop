"use client";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { num } from "@/lib/format";
import { castVote, useVotes, type Choice } from "@/lib/votes";

const COLOR = { pop: "#6fdcab", flop: "#ffd84d" };
const HOLD_MS = 500;

function HoldBubble({ label, color, onPop }: { label: string; color: string; onPop: () => void }) {
  const [s, set] = useState<"idle" | "hold" | "popped">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const fire = () => { set("popped"); timer.current = setTimeout(onPop, 280); };
  const stop = () => { if (s === "hold") { clearTimeout(timer.current); set("idle"); } };
  return (
    <button className={`bubble w-full max-w-[190px] font-display text-2xl ${s === "hold" ? "holding" : ""} ${s === "popped" ? "popped" : ""}`} style={{ background: color }} disabled={s === "popped"}
      onPointerDown={(e) => { if (e.button !== 0 || s !== "idle") return; set("hold"); timer.current = setTimeout(fire, HOLD_MS); }}
      onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}
      /* Keyboard and assistive tech send clicks with no pointer: commit at once. */
      onClick={(e) => { if (e.detail === 0 && s === "idle") fire(); }}>{label}</button>
  );
}

export function Vote({ id, symbol, base }: { id: string; symbol: string; base: { pop: number; flop: number } }) {
  const t = useTranslations("vote"), l = useLocale(), mine = useVotes()[id]?.choice;
  const [editing, setEditing] = useState(false);
  const commit = (c: Choice) => { castVote(id, c); setEditing(false); };
  const n = { pop: base.pop + (mine === "pop" ? 1 : 0), flop: base.flop + (mine === "flop" ? 1 : 0) };
  const total = n.pop + n.flop, popPct = Math.round((n.pop / total) * 100), pct = { pop: popPct, flop: 100 - popPct };
  return (
    <section aria-label={t("title")} className="rounded-[28px] bg-panel p-5 sm:p-6">
      <h2 className="text-2xl">{t("title")}</h2>
      <p className="mt-1 text-mute">{t("ask", { symbol })}</p>
      {mine && !editing ? (
        <div className="arrive" aria-live="polite">
          <div className="mt-4 flex h-[190px] items-center justify-center gap-2">
            {(["pop", "flop"] as const).map((c) => (
              <div key={c} className="bubble flex flex-col items-center justify-center" style={{ background: COLOR[c], width: Math.max(84, 178 * Math.sqrt(n[c] / Math.max(n.pop, n.flop))) }}>
                <span className="font-display text-2xl leading-none">{pct[c]}%</span><span className="text-sm font-bold">{t(c)}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 font-semibold">{t("yours", { choice: t(mine) })}</p>
          <p className="text-sm text-mute">{t("total", { n: num(total, l) })}</p>
          <button className="btn btn-line mt-3" onClick={() => setEditing(true)}>{t("change")}</button>
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 justify-items-center gap-5 px-2">
            {(["pop", "flop"] as const).map((c) => <HoldBubble key={c} label={t(c)} color={COLOR[c]} onPop={() => commit(c)} />)}
          </div>
          <p className="mt-5 text-center font-semibold">{t("hold")}</p>
          <p className="text-center text-sm text-mute">{t("hidden")}</p>
        </>
      )}
      <p className="mt-3 text-sm text-mute">{t("note")}</p>
    </section>
  );
}
