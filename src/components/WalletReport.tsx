import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { DemoWallet } from "@/lib/demo/wallets";
import { demoFact } from "@/lib/facts";
import { num, usd } from "@/lib/format";
import { classify, earnedBadges, RULES_VERSION, type WalletMetrics } from "@/lib/wallet/classify";
import { postsAboutWallet } from "@/lib/feed/build";
import { walletKey } from "@/lib/feed/text";
import { useDuration } from "./duration";
import { FollowButton } from "./feed/bits";
import { PostList } from "./feed/PostList";
import { HoldBars } from "./HoldBars";
import { Share } from "./Share";
import { FactValue, ReadChip, SourceLine } from "./Truth";
import { WalletCard } from "./WalletCard";

export function WalletReport({ wallet, locale }: { wallet: DemoWallet; locale: string }) {
  const t = useTranslations("wallet"), a = useTranslations("archetype"), b = useTranslations("badge"), f = useTranslations("feed"), s = useTranslations("share"), l = useLocale(), dur = useDuration();
  const m = wallet.metrics, c = classify(m), who = c.kind === "match" ? c.archetype : "none", badges = earnedBadges(m);
  const n = (v: number) => num(v, l);
  const fmt: [keyof WalletMetrics, (v: number) => string][] = [["ageDays", dur], ["daysSinceActive", (v) => t("ago", { n: v })], ["totalSwaps", n], ["swaps30d", n], ["distinctTokens", n], ["medianHoldDays", dur], ["maxHoldDays", dur], ["youngTokenShare", (v) => `${Math.round(v * 100)}%`], ["portfolioUsd", (v) => usd(v, l)]];
  const path = `/${locale}/wallet/${wallet.id}`;
  return (
    <div className="wrap mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-6">
        <WalletCard wallet={wallet} heading="h1" />
        <div className="mt-4"><Share text={s("walletText", { name: a(`${who}.name`) })} path={path} image={`${path}/card`} /></div>
        <div className="flex flex-wrap items-center gap-2"><Link href={`/versus/${wallet.id}`} className="btn bg-lemon text-dk">{t("challenge")}</Link><FollowButton id={walletKey(wallet.id)} name={wallet.name} className="min-h-[46px]" /><button disabled className="btn btn-line cursor-not-allowed opacity-70">{t("claim")}</button></div>
        <p className="mt-2 text-sm text-mute">{t("claimSoon")}</p>
      </div>
      <div className="grid min-w-0 gap-8">
        {c.kind === "match" && (
          <section className="rounded-[28px] border-2 border-dashed border-line p-5">
            <div className="flex flex-wrap items-center gap-3"><h2 className="text-xl">{t("why")}</h2><ReadChip /><span className="font-semibold">{t(`confidence.${c.confidence}`)}</span></div>
            <p className="mt-2">{a(`${c.archetype}.rule`)}</p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2"><div><dt className="text-sm text-mute">{t("strength")}</dt><dd className="font-semibold">{a(`${c.archetype}.strength`)}</dd></div><div><dt className="text-sm text-mute">{t("weakness")}</dt><dd className="font-semibold">{a(`${c.archetype}.weakness`)}</dd></div></dl>
            {c.runnerUp && <p className="mt-4">{t("runnerUp", { name: a(`${c.runnerUp}.name`) })}</p>}
          </section>
        )}
        <section><h2 className="mb-3 text-xl">{t("facts")}</h2>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">{fmt.map(([k, show]) => <FactValue key={k} label={t(`metric.${k as "ageDays"}`)} fact={demoFact(m[k])} format={show} />)}</dl>
          <SourceLine fact={demoFact(0)} /><p className="mt-1 text-sm text-mute">{t("coverage", { n: num(wallet.coverageSwaps, l), version: RULES_VERSION })}</p></section>
        <section className="rounded-[28px] bg-panel p-5"><HoldBars values={wallet.holdBuckets} /></section>
        <section><h2 className="mb-3 text-xl">{t("badges")}</h2>
          {badges.length ? <ul className="flex flex-wrap gap-3">{badges.map((x) => <li key={x} className="flex items-center gap-3 rounded-full bg-panel py-2 pr-5 pl-2"><span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-lemon font-display text-dk">{b(`${x}.name`)[0]}</span><span><span className="block font-bold">{b(`${x}.name`)}</span><span className="text-sm text-mute">{b(`${x}.rule`)}</span></span></li>)}</ul> : <p className="text-mute">{t("noBadges")}</p>}</section>
        <section><h2 className="mb-4 text-xl">{f("talk")}</h2><PostList posts={postsAboutWallet(wallet.id)} empty={f("talkEmpty")} /></section>
      </div>
    </div>
  );
}
