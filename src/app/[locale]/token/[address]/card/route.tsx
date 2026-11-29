import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { host, renderCard } from "@/lib/card";
import { CHECKS } from "@/lib/demo/tokens";
import { usd } from "@/lib/format";
import { getToken } from "@/lib/provider";
export async function GET(_: Request, { params }: { params: Promise<{ locale: string; address: string }> }) {
  const { locale, address } = await params, r = await getToken(address);
  if (r.kind !== "found" || !hasLocale(routing.locales, locale)) return new Response("Not found", { status: 404 });
  const t = await getTranslations({ locale }), x = r.data, n = (c: string) => String(CHECKS.filter((k) => x.checks[k] === c).length);
  // No vote result here: the tally stays hidden until you vote.
  return renderCard({ color: x.hue, art: <span style={{ fontFamily: "Display", fontSize: 260, color: "#1b0f24" }}>{x.symbol[0]}</span>, title: x.name, line: t("vote.title"), demo: t("truth.demo"), host: host(),
    stats: [[t("token.fact.liquidity"), usd(x.facts.liquidity.value!, locale)], [t("token.result.fail"), n("fail")], [t("token.result.warn"), n("warn")], [t("token.result.unknown"), n("unknown")]] });
}
