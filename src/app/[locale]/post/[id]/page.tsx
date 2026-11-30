import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Discussions } from "@/components/feed/Modules";
import { Thread } from "@/components/feed/Thread";
import { Link } from "@/i18n/navigation";
import { findPost } from "@/lib/demo/posts";
import type { Lang } from "@/lib/feed/types";
import { discussions } from "@/lib/feed/build";

type P = { params: Promise<{ locale: string; id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params, p = findPost(id), t = await getTranslations({ locale, namespace: "post" });
  return p ? { title: t("meta", { name: p.author }), description: p.text } : {};
}
export default async function PostPage({ params }: P) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const p = findPost(id), t = await getTranslations("post");
  if (!p && !/^local-[a-z0-9]+$/.test(id)) notFound();
  return (
    <div className="wrap mt-4 grid grid-cols-1 items-start gap-6 lg:max-w-[1000px] lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0"><Link href="/" className="mb-2 inline-flex min-h-11 items-center font-bold text-mute hover:text-ink">← {t("back")}</Link><h1 className="sr-only">{p ? t("meta", { name: p.author }) : t("open")}</h1><Thread id={id} post={p ?? null} /></div>
      <aside className="lg:sticky lg:top-4 lg:mt-13"><Discussions posts={discussions(5, locale as Lang).filter((x) => x.id !== id).slice(0, 4)} /></aside>
    </div>
  );
}
