import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HotStrip } from "@/components/feed/Feed";
import { PostList } from "@/components/feed/PostList";
import { postsWithTag, trendingTags, trendingTokens } from "@/lib/feed/build";

type P = { params: Promise<{ locale: string; tag: string }> };
const read = (raw: string) => { try { return decodeURIComponent(raw).slice(0, 60).toLowerCase(); } catch { return ""; } };
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: `#${read((await params).tag)}` }; }
export default async function Topic({ params }: P) {
  const { locale, tag: raw } = await params;
  setRequestLocale(locale);
  const tag = read(raw), t = await getTranslations("feed");
  return (
    <div className="mx-auto mt-6 w-full max-w-[640px] px-4">
      <h1 className="mb-5 text-4xl [overflow-wrap:anywhere]">{t("topicTitle", { tag })}</h1>
      <PostList posts={postsWithTag(tag)} about={{ tag }} empty={t("topicEmpty")} />
      <div className="mt-8"><HotStrip tags={trendingTags()} tokens={trendingTokens()} /></div>
    </div>
  );
}
