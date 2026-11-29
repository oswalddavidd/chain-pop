import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ARCHETYPE_COLOR, Character } from "@/components/Character";
import { routing } from "@/i18n/routing";
import { host, renderCard } from "@/lib/card";
import { num } from "@/lib/format";
import { getWallet } from "@/lib/provider";
import { classify } from "@/lib/wallet/classify";
export async function GET(_: Request, { params }: { params: Promise<{ locale: string; address: string }> }) {
  const { locale, address } = await params, r = await getWallet(address);
  if (r.kind !== "found" || !hasLocale(routing.locales, locale)) return new Response("Not found", { status: 404 });
  const t = await getTranslations({ locale }), m = r.data.metrics, c = classify(m), who = c.kind === "match" ? c.archetype : "none";
  const dur = (d: number) => (d < 1 ? t("wallet.hours", { n: Math.max(1, Math.round(d * 24)) }) : t("wallet.days", { n: Math.round(d) }));
  const line = c.kind === "match" ? t(`archetype.${c.archetype}.line`) : c.reason === "not-enough-history" ? t("archetype.none.notEnough") : t("archetype.none.noPattern");
  return renderCard({ color: ARCHETYPE_COLOR[who], art: <Character who={who} size={360} />, title: t(`archetype.${who}.name`), line, demo: t("truth.demo"), host: host(),
    stats: [[t("wallet.metric.ageDays"), dur(m.ageDays)], [t("wallet.metric.totalSwaps"), num(m.totalSwaps, locale)], [t("wallet.metric.medianHoldDays"), m.medianHoldDays === null ? t("truth.unknown") : dur(m.medianHoldDays)]] });
}
