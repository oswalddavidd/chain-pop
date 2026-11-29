"use client";
import { useLocale, useTranslations } from "next-intl";
import { TokenMark } from "@/components/Lists";
import { Link } from "@/i18n/navigation";
import { findDemoToken } from "@/lib/demo/tokens";
import { day } from "@/lib/format";
import { clearVotes, useVotes } from "@/lib/votes";
export default function You() {
  const t = useTranslations("you"), v = useTranslations("vote"), l = useLocale(), votes = useVotes();
  const rows = Object.entries(votes).flatMap(([id, x]) => { const token = findDemoToken(id); return token ? [{ token, ...x }] : []; }).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <div className="wrap mt-6 max-w-3xl">
      <h1 className="text-4xl">{t("title")}</h1><p className="mt-2 mb-8 text-lg text-mute">{t("lead")}</p>
      {rows.length === 0 ? <div className="rounded-[28px] bg-panel p-6"><p className="mb-4 text-lg font-semibold">{t("empty")}</p><Link href="/" className="btn btn-pink">{t("emptyCta")}</Link></div> : <>
        <h2 className="mb-3 text-2xl">{t("votes")}</h2>
        <ul className="grid gap-2">{rows.map((r) => <li key={r.token.id}><Link href={`/token/${r.token.id}`} className="flex items-center gap-3 rounded-2xl bg-panel p-4 hover:bg-raised"><TokenMark token={r.token} /><span><span className="block font-bold">{r.token.name}</span><span className="text-sm text-mute">{day(r.at, l)}</span></span><span className="ml-auto rounded-full px-4 py-1 font-display text-dk" style={{ background: r.choice === "pop" ? "#6fdcab" : "#ffd84d" }}>{v(r.choice)}</span></Link></li>)}</ul>
        <button className="btn btn-line mt-5" onClick={clearVotes}>{t("clear")}</button></>}
    </div>
  );
}
