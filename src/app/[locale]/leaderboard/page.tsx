import { useTranslations, useLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { ARCHETYPE_COLOR, Character } from "@/components/Character";
import { FactChip } from "@/components/Truth";
import { Link } from "@/i18n/navigation";
import { points, ranked } from "@/lib/demo/people";
import { demoFact } from "@/lib/facts";
import { num } from "@/lib/format";
export default function Ranks({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(use(params).locale);
  const t = useTranslations("ranks"), l = useLocale();
  return (
    <div className="wrap mt-6 max-w-4xl">
      <div className="flex flex-wrap items-center gap-3"><h1 className="text-4xl">{t("title")}</h1><FactChip fact={demoFact(0)} /></div><p className="mt-2 mb-6 text-lg text-mute">{t("lead")}</p>
      <table className="w-full text-left"><thead className="text-sm text-mute"><tr><th className="py-2 pr-2 font-medium">{t("rank")}</th><th className="font-medium">{t("who")}</th>{(["faceoffs", "badges", "votes"] as const).map((k) => <th key={k} className="hidden text-right font-medium sm:table-cell">{t(k)}</th>)}<th className="text-right font-medium">{t("points")}</th></tr></thead>
        <tbody>{ranked().map((p, i) => <tr key={p.handle} className="border-t border-line"><td className="w-14 py-3 font-display text-2xl">{i + 1}</td>
          <td><Link href={`/u/${p.handle}`} className="flex items-center gap-3 font-bold hover:underline"><span className="grid size-12 shrink-0 place-items-center rounded-full" style={{ background: ARCHETYPE_COLOR[p.archetype] }}><Character who={p.archetype} className="h-10 w-10" /></span>{p.handle}</Link></td>
          {[p.faceoffs, p.badges, p.votes].map((v, j) => <td key={j} className="tnum hidden text-right sm:table-cell">{num(v, l)}</td>)}<td className="tnum text-right text-lg font-bold">{num(points(p), l)}</td></tr>)}</tbody></table>
      <p className="mt-4 text-sm text-mute">{t("rule")}</p>
    </div>
  );
}
