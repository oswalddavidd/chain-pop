import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { WalletPicker } from "@/components/Lists";
import { ScanBox } from "@/components/ScanBox";
export default function Scan({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(use(params).locale);
  const t = useTranslations("scan");
  return (
    <>
      <section className="on-color bg-sky text-dk"><div className="wrap py-10"><h1 className="text-4xl">{t("title")}</h1><p className="mt-3 mb-6 text-lg font-medium">{t("lead")}</p><div className="max-w-xl"><ScanBox /></div></div></section>
      <section className="wrap mt-10"><h2 className="mb-4 text-2xl">{t("try")}</h2><WalletPicker href={(w) => `/wallet/${w.id}`} /></section>
    </>
  );
}
