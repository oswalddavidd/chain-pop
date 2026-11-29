import { useLocale, useTranslations } from "next-intl";
import { HOLD_BUCKETS } from "@/lib/demo/wallets";
import { num } from "@/lib/format";
export function HoldBars({ values }: { values: number[] }) {
  const t = useTranslations("wallet"), l = useLocale(), max = Math.max(...values, 1);
  const label = (b: string) => b.replace("<", "< ").replace("d", t("dayUnit"));
  return (
    <div>
      <h2 className="text-xl">{t("holdTitle")}</h2><p className="text-sm text-mute">{t("holdUnit")}</p>
      <ul className="mt-4 grid gap-2">
        {HOLD_BUCKETS.map((b, i) => (
          <li key={b} className="grid grid-cols-[84px_1fr] items-center gap-3 rounded-lg hover:bg-raised" title={`${label(b)}: ${num(values[i], l)}`}>
            <span className="tnum text-sm text-mute">{label(b)}</span>
            <span className="flex items-center gap-2"><span className="h-5 rounded-r" style={{ width: `${(values[i] / max) * 82}%`, background: "var(--c1)" }} /><span className="tnum text-sm font-semibold">{num(values[i], l)}</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
