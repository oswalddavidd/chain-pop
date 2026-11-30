import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { use } from "react";
import { Feed, HotStrip } from "@/components/feed/Feed";
import { Discussions, MostActive, People } from "@/components/feed/Modules";
import { ScanBox } from "@/components/ScanBox";
import { buildFeed, discussions, page, today, trendingTags, trendingTokens } from "@/lib/feed/build";
import type { Lang } from "@/lib/feed/types";

// Everyone's first page is the same and cached; picks rotate at 00:00 UTC.
export const revalidate = 600;
export default function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("scan"), f = useTranslations("feed");
  const first = page(buildFeed("forYou", { lang: locale as Lang, follows: [], day: today() }), 0);
  return (
    <div className="mx-auto grid w-full max-w-[640px] grid-cols-1 items-start gap-6 px-4 lg:max-w-[1000px] lg:grid-cols-[minmax(0,1fr)_300px] xl:max-w-[1280px] xl:grid-cols-[290px_minmax(0,1fr)_300px] ">
      <aside className="sticky top-4 hidden grid-cols-1 gap-4 xl:grid"><People /></aside>
      <div className="min-w-0"><Feed first={first} hot={<HotStrip tags={trendingTags()} tokens={trendingTokens()} />} /></div>
      <aside className="sticky top-4 hidden grid-cols-1 gap-4 lg:grid">
        <section className="on-color rounded-[28px] bg-sky p-4 text-dk"><h2 className="mb-3 text-lg">{t("title")}</h2><ScanBox /></section>
        <div className="hidden xl:block"><Discussions posts={discussions(4, locale as Lang)} /></div>
        <MostActive />
        <p className="px-2 text-sm text-mute">{f("newToday")}</p>
      </aside>
    </div>
  );
}
