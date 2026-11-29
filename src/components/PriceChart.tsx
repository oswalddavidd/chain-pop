"use client";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Point } from "@/lib/demo/tokens";
import { day, usd } from "@/lib/format";

const H = 200, PAD = { t: 14, r: 10, b: 26, l: 10 };
export function PriceChart({ data }: { data: Point[] }) {
  const t = useTranslations("token"), l = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640), [i, setI] = useState<number | null>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, e.contentRect.width)));
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const ps = data.map((d) => d.price), lo = Math.min(...ps), hi = Math.max(...ps);
  const x = (k: number) => PAD.l + (k / (data.length - 1)) * (w - PAD.l - PAD.r);
  const y = (p: number) => PAD.t + (1 - (p - lo) / (hi - lo || 1)) * (H - PAD.t - PAD.b);
  const line = data.map((d, k) => `${k ? "L" : "M"}${x(k).toFixed(1)} ${y(d.price).toFixed(1)}`).join("");
  const at = i ?? data.length - 1, cur = data[at];
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setI(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - r.left - PAD.l) / (w - PAD.l - PAD.r)) * (data.length - 1)))));
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) { e.preventDefault(); setI(Math.max(0, Math.min(data.length - 1, at + step))); }
  };
  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="text-xl">{t("priceTitle")}</h2>
        <span className="tnum font-semibold" aria-live="off">{usd(cur.price, l)} <span className="font-normal text-mute">{day(cur.date, l)}</span></span></figcaption>
      <div ref={box} className="relative mt-2">
        <svg width={w} height={H} tabIndex={0} role="img" aria-label={`${t("priceTitle")}. ${t("low")} ${usd(lo, l)}, ${t("high")} ${usd(hi, l)}.`} className="block max-w-full" style={{ touchAction: "pan-y" }} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setI(null)} onKeyDown={key} onBlur={() => setI(null)}>
          {[hi, lo].map((v) => <line key={v} x1={PAD.l} x2={w - PAD.r} y1={y(v)} y2={y(v)} stroke="var(--line)" />)}
          <path d={`${line}L${x(data.length - 1)} ${H - PAD.b}L${x(0)} ${H - PAD.b}Z`} fill="var(--c1)" opacity=".1" />
          <path d={line} fill="none" stroke="var(--c1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {i !== null && <line x1={x(at)} x2={x(at)} y1={PAD.t} y2={H - PAD.b} stroke="var(--mute)" />}
          <circle cx={x(at)} cy={y(cur.price)} r="5" fill="var(--c1)" stroke="var(--panel)" strokeWidth="2" />
          <text x={PAD.l} y={H - 6} fontSize="13" fill="var(--mute)">{day(data[0].date, l, false)}</text>
          <text x={w - PAD.r} y={H - 6} fontSize="13" textAnchor="end" fill="var(--mute)">{day(data.at(-1)!.date, l, false)}</text>
        </svg>
      </div>
      <p className="tnum text-sm text-mute">{t("low")} {usd(lo, l)} · {t("high")} {usd(hi, l)}</p>
      <details className="mt-2 text-sm"><summary className="cursor-pointer py-2 text-mute">{t("showTable")}</summary>
        <div className="max-h-56 overflow-auto" tabIndex={0}><table className="tnum w-full text-left"><thead><tr><th>{t("date")}</th><th className="text-right">{t("fact.price")}</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.date} className="border-t border-line"><td>{day(d.date, l)}</td><td className="text-right">{usd(d.price, l)}</td></tr>)}</tbody></table></div></details>
    </figure>
  );
}
