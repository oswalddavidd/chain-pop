import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HolderBar } from "@/components/HolderBar";
import { TokenList, TokenMark } from "@/components/Lists";
import { PriceChart } from "@/components/PriceChart";
import { Share } from "@/components/Share";
import { FactChip, FactValue, SourceLine } from "@/components/Truth";
import { PostList } from "@/components/feed/PostList";
import { Vote } from "@/components/Vote";
import { CHECKS, demoTokens, type CheckResult } from "@/lib/demo/tokens";
import { postsAboutToken } from "@/lib/feed/build";
import { num, usd } from "@/lib/format";
import { getToken } from "@/lib/provider";

type P = { params: Promise<{ locale: string; address: string }> };
const MARK: Record<CheckResult, [string, string]> = { pass: ["✓", "#6fdcab"], warn: ["!", "#ffd84d"], fail: ["✕", "#ff8f8f"], unknown: ["?", "#cdb5d6"] };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, address } = await params, r = await getToken(address), t = await getTranslations({ locale });
  return r.kind === "found" ? { title: r.data.name, description: t("share.tokenText", { name: r.data.name }), openGraph: { images: [{ url: `/${locale}/token/${address}/card`, width: 1200, height: 630 }] }, twitter: { card: "summary_large_image" } } : { title: t("wallet.notConnectedTitle") };
}
export default async function Page({ params }: P) {
  const { locale, address } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("token"), k = await getTranslations("check"), w = await getTranslations("wallet"), s = await getTranslations("share"), f = await getTranslations("feed");
  const r = await getToken(address);
  if (r.kind !== "found") return (
    <div className="wrap mt-8"><h1 className="text-3xl">{r.kind === "invalid" ? w("invalidTitle") : w("notConnectedTitle")}</h1><p className="mt-3 mb-8 max-w-[60ch] text-lg">{r.kind === "invalid" ? w("invalid") : t("notConnected")}</p><TokenList tokens={demoTokens} /></div>
  );
  const x = r.data, n = (v: number) => num(v, locale), u = (v: number) => usd(v, locale), count = (c: CheckResult) => CHECKS.filter((y) => x.checks[y] === c).length;
  const F = [["price", u], ["mcap", u], ["fdv", u], ["liquidity", u], ["volume", u], ["supplyTotal", n], ["supplyCirc", n]] as const;
  const path = `/${locale}/token/${x.id}`;
  return (
    <div className="wrap mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
      <div className="grid min-w-0 gap-8">
        <header className="flex items-center gap-4"><TokenMark token={x} className="size-16 text-3xl" /><div className="min-w-0"><h1 className="text-3xl">{x.name}</h1><p className="mt-1 flex flex-wrap items-center gap-2 text-mute">${x.symbol} · {t("onSolana")} · <span className="break-all">{x.id}</span> <FactChip fact={x.facts.price} /></p></div></header>
        <div className="rounded-[28px] bg-panel p-5"><PriceChart data={x.history} /></div>
        <section><dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">{F.map(([key, fmt]) => <FactValue key={key} label={t(`fact.${key}`)} fact={x.facts[key]} format={fmt} />)}</dl><SourceLine fact={x.facts.price} /></section>
        <section>
          <h2 className="text-2xl">{t("checks")}</h2><p className="mt-1 max-w-[62ch] text-mute">{t("checksLead")}</p>
          <p className="mt-2 font-semibold">{t("count", { pass: count("pass"), warn: count("warn"), fail: count("fail"), unknown: count("unknown") })}</p>
          <ul className="mt-4 divide-y divide-line">{CHECKS.map((c) => { const res = x.checks[c], [m, col] = MARK[res]; return (
            <li key={c} className="flex gap-4 py-3.5"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full font-bold text-dk" style={{ background: col }}>{m}</span><div><p className="font-bold">{k(`${c}.name`)} <span className="font-medium text-mute">{t(`result.${res}`)}</span></p><p>{k(`${c}.${res}`)}</p></div></li>); })}</ul>
          <SourceLine fact={x.facts.price} />
        </section>
        <section className="rounded-[28px] bg-panel p-5"><h2 className="mb-4 text-xl">{t("holders")}</h2><HolderBar holders={x.holders} /><p className="mt-4">{t(x.top10Change30d >= 0 ? "top10Up" : "top10Down", { n: n(Math.abs(x.top10Change30d)) })}</p><SourceLine fact={x.facts.price} /></section>
        <section><h2 className="mb-4 text-2xl">{f("talk")}</h2><PostList posts={postsAboutToken(x.id)} about={{ token: { id: x.id, symbol: x.symbol } }} empty={f("talkEmpty")} /></section>
      </div>
      <div className="grid gap-5 lg:sticky lg:top-6"><Vote id={x.id} symbol={`$${x.symbol}`} base={x.votes} /><Share text={s("tokenText", { name: x.name })} path={path} image={`${path}/card`} /></div>
    </div>
  );
}
