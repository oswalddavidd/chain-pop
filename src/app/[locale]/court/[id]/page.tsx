import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/feed/bits";
import { PostList } from "@/components/feed/PostList";
import { CaseCard } from "@/components/feed/Verdict";
import { TokenMark } from "@/components/Lists";
import { Share } from "@/components/Share";
import { SourceLine } from "@/components/Truth";
import { Link } from "@/i18n/navigation";
import { findCase } from "@/lib/demo/cases";
import { findDemoToken } from "@/lib/demo/tokens";
import { postsAboutToken } from "@/lib/feed/build";
import type { Lang } from "@/lib/feed/types";

type P = { params: Promise<{ locale: string; id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params, c = findCase(id);
  return c ? { title: c.question[locale as Lang] } : {};
}
export default async function CasePage({ params }: P) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const c = findCase(id), x = c && findDemoToken(c.tokenId);
  if (!c || !x) notFound();
  const l = locale as Lang, t = await getTranslations("court"), k = await getTranslations("check"), r = await getTranslations("token"), f = await getTranslations("feed");
  return (
    <div className="wrap mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <h1 className="sr-only">{c.question[l]}</h1>
      <div className="grid min-w-0 gap-5 lg:sticky lg:top-6"><CaseCard c={c} link={false} /><Share text={t("shareText", { question: c.question[l] })} path={`/${locale}/court/${c.id}`} /><p className="text-sm text-mute">{t("note")}</p></div>
      <div className="grid min-w-0 gap-8">
        <section><h2 className="text-2xl">{t("evidence")}</h2>
          <Link href={`/token/${x.id}`} className="mt-3 flex items-center gap-3 hover:underline"><TokenMark token={x} /><span><span className="block font-bold">{x.name}</span><span className="text-mute">{t("report")}</span></span></Link>
          <dl className="mt-4 grid gap-2">{c.exhibits.map((e) => <div key={e} className="rounded-2xl bg-panel p-4"><dt className="font-bold">{k(`${e}.name`)}: {r(`result.${x.checks[e]}`)}</dt><dd>{k(`${e}.${x.checks[e]}`)}</dd></div>)}</dl>
          <SourceLine fact={x.facts.price} /></section>
        <section><h2 className="mb-4 text-2xl">{t("arguments")}</h2>
          <ul className="grid gap-4 sm:grid-cols-2">{c.arguments.map((a) => <li key={a.author} className="on-color rounded-[28px] p-5 text-dk" style={{ background: a.side === "a" ? "#fff" : "#d9c4ff" }}><p className="font-display">{c.side[a.side][l]}</p><p className="mt-2 text-lg leading-snug font-semibold">{a.text[l]}</p><Link href={`/u/${a.author}`} className="mt-3 flex items-center gap-2 font-semibold hover:underline"><Avatar handle={a.author} className="size-9" />{a.author}</Link></li>)}</ul></section>
        <section><h2 className="mb-4 text-2xl">{f("talk")}</h2><PostList posts={postsAboutToken(x.id)} about={{ token: { id: x.id, symbol: x.symbol } }} empty={f("talkEmpty")} /></section>
      </div>
    </div>
  );
}
