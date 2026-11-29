import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Header, TabBar } from "@/components/Shell";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";
import "../globals.css";

type P = { children: ReactNode; params: Promise<{ locale: string }> };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1b0f24" };
export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t("title"), template: `%s | ${t("title")}` }, description: t("description"),
    // Demo build: keep invented data out of search engines.
    robots: { index: false },
  };
}
const THEME = `try{document.documentElement.dataset.theme=localStorage.getItem("chainpop.theme")==="light"?"light":"dark"}catch(e){}`;
export default async function Layout({ children, params }: P) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME }} /></head>
      <body>
        <NextIntlClientProvider>
          <Header />
          <main id="main" className="pb-28 lg:pb-16">{children}</main>
          <TabBar />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
