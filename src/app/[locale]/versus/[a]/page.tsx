import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { WalletPicker } from "@/components/Lists";
import { Share } from "@/components/Share";
import { WalletCard } from "@/components/WalletCard";
import { findDemoWallet } from "@/lib/demo/wallets";
export default async function Pick({ params }: { params: Promise<{ locale: string; a: string }> }) {
  const { locale, a } = await params;
  setRequestLocale(locale);
  const w = findDemoWallet(a);
  if (!w) notFound();
  const t = await getTranslations("versus"), s = await getTranslations("share");
  return (
    <div className="wrap mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <div className="min-w-0"><h1 className="mb-4 text-4xl">{t("title")}</h1><WalletCard wallet={w} /></div>
      <section><h2 className="text-2xl">{t("pick")}</h2><p className="mt-1 mb-4 text-mute">{t("pickLead")}</p><Share text={s("versusText")} path={`/${locale}/versus/${w.id}`} /><div className="mt-4"><WalletPicker except={w.id} href={(x) => `/versus/${w.id}/${x.id}`} /></div></section>
    </div>
  );
}
