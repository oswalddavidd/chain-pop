import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { ARCHETYPE_COLOR, Character } from "@/components/Character";
import { TokenList, TokenMark } from "@/components/Lists";
import { PopCast } from "@/components/PopCast";
import { ScanBox } from "@/components/ScanBox";
import { Vote } from "@/components/Vote";
import { WalletCard } from "@/components/WalletCard";
import { Link } from "@/i18n/navigation";
import { demoTokens } from "@/lib/demo/tokens";
import { demoWallets } from "@/lib/demo/wallets";
import { ARCHETYPES } from "@/lib/wallet/classify";

// Everyone sees the same picks; they rotate at 00:00 UTC.
export const revalidate = 600;
export default function Home({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(use(params).locale);
  const t = useTranslations("home"), a = useTranslations("archetype");
  const d = Math.floor(Date.now() / 864e5), token = demoTokens[d % demoTokens.length], wallet = demoWallets[d % 5];
  return (
    <>
      <section className="on-color bg-pink text-dk">
        <div className="wrap grid items-center gap-8 py-8 md:grid-cols-[1.15fr_1fr] md:py-12">
          <div>
            <h1 className="text-4xl sm:text-5xl">{t("title")}</h1>
            <p className="mt-4 mb-6 max-w-[46ch] text-lg font-medium">{t("lead")}</p>
            <ScanBox />
          </div>
          <PopCast />
        </div>
      </section>
      <div className="wrap mt-10 grid items-start gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-4 text-2xl">{t("todayToken")}</h2>
          <Link href={`/token/${token.id}`} className="mb-3 flex items-center gap-3 rounded-2xl p-1 hover:underline"><TokenMark token={token} /><span><span className="block text-lg font-bold">{token.name}</span><span className="text-mute">{t("seeReport")}</span></span></Link>
          <Vote id={token.id} symbol={`$${token.symbol}`} base={token.votes} />
        </section>
        <section>
          <h2 className="mb-4 text-2xl">{t("todayWallet")}</h2>
          <WalletCard wallet={wallet} />
          <Link href={`/wallet/${wallet.id}`} className="btn btn-line mt-3">{t("seeWallet")}</Link>
        </section>
      </div>
      <section className="wrap mt-14"><h2 className="mb-4 text-2xl">{t("moreTokens")}</h2><TokenList tokens={demoTokens.filter((x) => x.id !== token.id)} /></section>
      <section className="wrap mt-14">
        <h2 className="text-2xl">{t("cast")}</h2><p className="mt-1 mb-5 text-mute">{t("castLead")}</p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ARCHETYPES.map((x) => (
            <li key={x} className="flex items-center gap-4 lg:block"><span className="grid w-24 shrink-0 place-items-center rounded-3xl py-3 lg:w-full" style={{ background: ARCHETYPE_COLOR[x] }}><Character who={x} className="h-20 w-20 lg:h-28 lg:w-28" /></span>
              <div className="lg:mt-3"><h3>{a(`${x}.name`)}</h3><p className="mt-1 text-[15px] text-mute">{a(`${x}.rule`)}</p></div></li>
          ))}
        </ul>
      </section>
    </>
  );
}
