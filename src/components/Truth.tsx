import { useLocale, useTranslations } from "next-intl";
import type { Fact } from "@/lib/facts";
import { day } from "@/lib/format";

/** Solid chip = measured, dashed chip = interpretation. Never color alone. */
const src = (fact: Pick<Fact<unknown>, "status" | "source">, t: (k: "demoSource") => string) => (fact.status === "demo" ? t("demoSource") : fact.source);
export function FactChip({ fact }: { fact: Pick<Fact<unknown>, "status" | "source" | "observedAt"> }) {
  const t = useTranslations("truth"), l = useLocale();
  const label = fact.status === "verified" ? t("fact") : fact.status === "demo" ? t("demo") : t("unknown");
  return (
    <span className={`inline-block rounded-full px-2.5 text-[13px] font-semibold ${fact.status === "verified" ? "bg-mint text-dk" : fact.status === "demo" ? "bg-lemon text-dk" : "bg-raised text-ink"}`}
      title={t("source", { source: src(fact, t), date: day(fact.observedAt, l) })}>{label}</span>
  );
}
export function SourceLine({ fact }: { fact: Pick<Fact<unknown>, "status" | "source" | "observedAt"> }) {
  const t = useTranslations("truth"), l = useLocale();
  return <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-mute"><FactChip fact={fact} />{t("source", { source: src(fact, t), date: day(fact.observedAt, l) })}</p>;
}
export function ReadChip() {
  return <span className="inline-block rounded-full border-2 border-dashed border-current px-2.5 text-[13px] font-semibold">{useTranslations("truth")("read")}</span>;
}
/** The only way a chain number reaches the screen. */
export function FactValue<T>({ label, fact, format }: { label: string; fact: Fact<T>; format: (v: T) => string }) {
  const t = useTranslations("truth");
  return (
    <div className="rounded-2xl bg-panel p-4">
      <dt className="text-sm text-mute">{label}</dt>
      <dd className="tnum mt-0.5 text-xl font-bold">{fact.value === null ? <span className="text-mute">{t("unknown")}</span> : format(fact.value)}</dd>
    </div>
  );
}
