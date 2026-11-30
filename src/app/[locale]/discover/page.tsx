import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";
import { HotStrip } from "@/components/feed/Feed";
import { Discussions, MostActive } from "@/components/feed/Modules";
import { TokenList, TokenMark } from "@/components/Lists";
import { PopCast } from "@/components/PopCast";
import { ScanBox } from "@/components/ScanBox";
import { Vote } from "@/components/Vote";
import { WalletCard } from "@/components/WalletCard";
import { Link } from "@/i18n/navigation";
import { demoTokens } from "@/lib/demo/tokens";
import { demoWallets } from "@/lib/demo/wallets";
import type { Lang } from "@/lib/feed/types";
import { discussions, today, trendingTags, trendingTokens } from "@/lib/feed/build";

type P = { params: Promise<{ locale: string }> };
export const revalidate = 600;
export async function generateMetadata({ params }: P): Promise<Metadata> {
  return { title: (await getTranslations({ locale: (await params).locale, namespace: "nav" }))("discover") };
}
export default function Discover({ params }: P) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("home"), x = useTranslations("discover");
  const d = today(), token = demoTokens[d % demoTokens.length], wallet = demoWallets[d % 5];
  return (
    <>
      <section className="on-color bg-pink text-dk">
        <div className="wrap grid items-center gap-8 py-8 md:grid-cols-[1.15fr_1fr]">
          <div><h1 className="text-4xl sm:text-5xl">{x("title")}</h1><p className="mt-4 mb-6 max-w-[46ch] text-lg font-medium">{x("lead")}</p><ScanBox /></div>
          <PopCast />
        </div>
      </section>
      <div className="wrap mt-8"><HotStrip tags={trendingTags()} tokens={trendingTokens()} /></div>
      <div className="wrap mt-10 grid items-start gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-4 text-2xl">{t("todayToken")}</h2>
          <Link href={`/token/${token.id}`} className="mb-3 flex items-center gap-3 rounded-2xl p-1 hover:underline"><TokenMark token={token} /><span><span className="block text-lg font-bold">{token.name}</span><span className="text-mute">{t("seeReport")}</span></span></Link>
          <Vote id={token.id} symbol={`$${token.symbol}`} base={token.votes} />
        </section>
        <section><h2 className="mb-4 text-2xl">{t("todayWallet")}</h2><WalletCard wallet={wallet} /><Link href={`/wallet/${wallet.id}`} className="btn btn-line mt-3">{t("seeWallet")}</Link></section>
      </div>
      <section className="wrap mt-14"><h2 className="mb-4 text-2xl">{t("moreTokens")}</h2><TokenList tokens={demoTokens.filter((y) => y.id !== token.id)} /></section>
      <div className="wrap mt-14 grid items-start gap-4 md:grid-cols-2"><Discussions posts={discussions(4, locale as Lang)} /><MostActive /></div>
    </>
  );
}
