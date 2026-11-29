import { useLocale, useTranslations } from "next-intl";
import { shortAddress } from "@/lib/address";
import type { DemoWallet } from "@/lib/demo/wallets";
import { num } from "@/lib/format";
import { classify } from "@/lib/wallet/classify";
import { ARCHETYPE_COLOR, Character } from "./Character";
import { useDuration } from "./duration";
import { ReadChip } from "./Truth";

export function WalletCard({ wallet, heading: H = "h2" }: { wallet: DemoWallet; heading?: "h1" | "h2" }) {
  const t = useTranslations("archetype"), w = useTranslations("wallet"), d = useTranslations("truth"), l = useLocale(), dur = useDuration();
  const c = classify(wallet.metrics), who = c.kind === "match" ? c.archetype : "none", m = wallet.metrics;
  const line = c.kind === "match" ? t(`${c.archetype}.line`) : c.reason === "not-enough-history" ? t("none.notEnough") : t("none.noPattern");
  const stats: [string, string][] = [[w("metric.ageDays"), dur(m.ageDays)], [w("metric.totalSwaps"), num(m.totalSwaps, l)], [w("metric.medianHoldDays"), m.medianHoldDays === null ? d("unknown") : dur(m.medianHoldDays)]];
  return (
    <article className="on-color overflow-hidden rounded-[32px] p-5 text-dk sm:p-6" style={{ background: ARCHETYPE_COLOR[who] }}>
      <div className="flex items-center justify-between gap-2 font-semibold"><span className="truncate">{shortAddress(wallet.name)}</span><span className="rounded-full bg-dk px-2.5 text-[13px] text-lemon">{d("demo")}</span></div>
      <Character who={who} className="mx-auto my-3 h-44 w-44" />
      <div className="mb-2"><ReadChip /></div>
      <H className="text-3xl sm:text-4xl">{t(`${who}.name`)}</H>
      <p className="mt-2 text-lg font-semibold">{line}</p>
      <dl className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-dk p-4 text-white">
        {stats.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-[13px] leading-tight text-[#cdb5d6]">{k}</dt><dd className="tnum mt-1 font-bold">{v}</dd></div>)}
      </dl>
    </article>
  );
}
