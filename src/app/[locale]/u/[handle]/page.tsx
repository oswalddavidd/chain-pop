import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { FollowButton } from "@/components/feed/bits";
import { PostList } from "@/components/feed/PostList";
import { WalletCard } from "@/components/WalletCard";
import { Link } from "@/i18n/navigation";
import { findPerson, points } from "@/lib/demo/people";
import { demoPosts } from "@/lib/demo/posts";
import { findDemoWallet } from "@/lib/demo/wallets";
export default async function Profile({ params }: { params: Promise<{ locale: string; handle: string }> }) {
  const { locale, handle } = await params;
  setRequestLocale(locale);
  const p = findPerson(handle);
  if (!p) notFound();
  const t = await getTranslations(), w = findDemoWallet(p.walletId)!;
  return (
    <div className="wrap mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      <div className="min-w-0"><WalletCard wallet={w} /></div>
      <div><h1 className="text-4xl">{p.handle}</h1>
        <dl className="mt-5 grid grid-cols-2 gap-2">{([["points", points(p)], ["faceoffs", p.faceoffs], ["badges", p.badges], ["votes", p.votes]] as const).map(([k, v]) => <div key={k} className="rounded-2xl bg-panel p-4"><dt className="text-sm text-mute">{t(`ranks.${k}`)}</dt><dd className="tnum text-2xl font-bold">{v}</dd></div>)}</dl>
        <p className="mt-2 text-sm text-mute">{t("demoBar")}</p>
        <div className="mt-5 flex flex-wrap gap-2"><FollowButton id={p.handle} name={p.handle} className="min-h-[46px]" /><Link href={`/wallet/${w.id}`} className="btn btn-pink">{t("person.view")}</Link><Link href={`/versus/${w.id}`} className="btn btn-line">{t("wallet.challenge")}</Link></div>
        <h2 className="mt-8 mb-4 text-2xl">{t("you.tab.posts")}</h2><PostList posts={demoPosts.filter((x) => x.author === p.handle)} empty={t("feed.topicEmpty")} /></div>
    </div>
  );
}
