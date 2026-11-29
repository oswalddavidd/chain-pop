import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { WalletPicker } from "@/components/Lists";
import { WalletReport } from "@/components/WalletReport";
import { getWallet } from "@/lib/provider";
import { classify } from "@/lib/wallet/classify";

type P = { params: Promise<{ locale: string; address: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, address } = await params, r = await getWallet(address);
  const t = await getTranslations({ locale });
  if (r.kind !== "found") return { title: t("wallet.notConnectedTitle") };
  const c = classify(r.data.metrics), who = c.kind === "match" ? c.archetype : "none";
  return { title: t(`archetype.${who}.name`), description: t("home.lead"), openGraph: { images: [{ url: `/${locale}/wallet/${address}/card`, width: 1200, height: 630 }] }, twitter: { card: "summary_large_image" } };
}
export default async function Page({ params }: P) {
  const { locale, address } = await params;
  setRequestLocale(locale);
  const r = await getWallet(address);
  if (r.kind === "found") return <WalletReport wallet={r.data} locale={locale} />;
  const t = await getTranslations();
  const live = r.kind === "not-connected";
  return (
    <div className="wrap mt-8">
      <h1 className="text-3xl">{live ? t("wallet.notConnectedTitle") : t("wallet.invalidTitle")}</h1>
      <p className="mt-2 text-sm break-all text-mute">{decodeURIComponent(address).slice(0, 64)}</p>
      <p className="mt-3 max-w-[60ch] text-lg">{live ? t("wallet.notConnected") : t("wallet.invalid")}</p>
      <h2 className="mt-8 mb-4 text-2xl">{t("scan.try")}</h2><WalletPicker href={(w) => `/wallet/${w.id}`} />
    </div>
  );
}
