"use client";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { findCase } from "@/lib/demo/cases";
import { CHECKS, findDemoToken, type DemoToken } from "@/lib/demo/tokens";
import { findDemoWallet } from "@/lib/demo/wallets";
import { ME, type Embed, type Post } from "@/lib/feed/types";
import { num, usd } from "@/lib/format";
import { answerPoll, useSocial } from "@/lib/social";
import { classify } from "@/lib/wallet/classify";
import { ARCHETYPE_COLOR, Character } from "../Character";
import { TokenMark } from "../TokenMark";
import { PriceChart } from "../PriceChart";
import { FactChip } from "../Truth";
import { Scene } from "./Scene";
import { CaseCard } from "./Verdict";

const whoIs = (id: string) => { const w = findDemoWallet(id), c = w && classify(w.metrics); return c?.kind === "match" ? c.archetype : ("none" as const); };

function TokenStrip({ token }: { token: DemoToken }) {
  const l = useLocale(), t = useTranslations("token"), n = (r: string) => CHECKS.filter((c) => token.checks[c] === r).length;
  return (
    <Link href={`/token/${token.id}`} className="relative z-10 flex items-center gap-3 rounded-3xl border-2 border-line p-4 transition-colors hover:bg-raised">
      <TokenMark token={token} />
      <span className="min-w-0 flex-1"><span className="block truncate font-bold">{token.name}</span><span className="block text-sm text-mute">{t("count", { pass: n("pass"), warn: n("warn"), fail: n("fail"), unknown: n("unknown") })}</span></span>
      <span className="shrink-0 text-right"><span className="tnum block font-semibold">{usd(token.facts.price.value!, l)}</span><FactChip fact={token.facts.price} /></span>
    </Link>
  );
}
function Duel({ a, b }: { a: string; b: string }) {
  const t = useTranslations("versus"), ar = useTranslations("archetype");
  return (
    <Link href={`/versus/${a}/${b}`} className="on-color relative z-10 grid grid-cols-2 overflow-hidden rounded-3xl text-center text-dk">
      {[a, b].map((id) => { const who = whoIs(id); return <span key={id} className="flex flex-col items-center px-2 py-5" style={{ background: ARCHETYPE_COLOR[who] }}><Character who={who} className="h-24 w-24 sm:h-32 sm:w-32" /><span className="mt-2 font-display leading-tight">{ar(`${who}.name`)}</span><span className="text-sm font-semibold">{findDemoWallet(id)?.name}</span></span>; })}
      <span className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 -rotate-6 place-items-center rounded-full bg-dk font-display text-lg text-lemon">{t("vs")}</span>
    </Link>
  );
}
function WalletStrip({ id }: { id: string }) {
  const ar = useTranslations("archetype"), d = useTranslations("truth"), who = whoIs(id), w = findDemoWallet(id);
  if (!w) return null;
  return (
    <Link href={`/wallet/${id}`} className="on-color relative z-10 flex items-center gap-4 rounded-3xl p-4 text-dk" style={{ background: ARCHETYPE_COLOR[who] }}>
      <Character who={who} className="h-24 w-24 shrink-0" />
      <span className="min-w-0"><span className="block font-display text-xl leading-tight">{ar(`${who}.name`)}</span><span className="font-semibold">{w.name}</span> <span className="rounded-full bg-dk px-2.5 text-[13px] font-semibold text-lemon">{d("demo")}</span></span>
    </Link>
  );
}
function Poll({ post, embed }: { post: Post; embed: Extract<Embed, { type: "poll" }> }) {
  const t = useTranslations("post"), l = useLocale(), mine = useSocial().polls[post.id];
  const [pct, total] = (() => { const v = embed.votes.map((n, i) => n + (i === mine ? 1 : 0)), sum = v.reduce((a, b) => a + b, 0); return [v.map((n) => Math.round((n / sum) * 100)), sum]; })();
  return (
    <div className="relative z-10">
      <ul className="grid gap-2" lang={post.lang}>
        {embed.options.map((o, i) => <li key={i}>{mine === undefined
          ? <button onClick={() => answerPoll(post.id, i)} className="min-h-12 w-full rounded-full border-2 border-line px-5 text-left font-semibold hover:bg-raised active:scale-[.98]">{o}</button>
          : <div className={`relative flex min-h-12 items-center justify-between gap-3 overflow-hidden rounded-full border-2 px-5 font-semibold ${i === mine ? "border-ink" : "border-line"}`}><span className="absolute inset-y-0 left-0 bg-raised" style={{ width: `${pct[i]}%` }} /><span className="relative min-w-0 break-words">{i === mine && <span aria-hidden="true">✓ </span>}{o}</span><span className="tnum relative">{pct[i]}%</span></div>}</li>)}
      </ul>
      <p className="mt-2 text-sm text-mute" aria-live="polite">{mine === undefined ? t("pollHidden") : post.author === ME ? null : t("pollVotes", { n: num(total, l) })}</p>
    </div>
  );
}
export function EmbedView({ post }: { post: Post }) {
  const e = post.embed;
  if (!e) return null;
  switch (e.type) {
    case "scene": return <Scene scene={e.scene} alt={e.alt} />;
    case "photo": return <Photo src={e.src} alt={e.alt} />;
    case "poll": return <Poll post={post} embed={e} />;
    case "wallet": return <WalletStrip id={e.walletId} />;
    case "versus": return <Duel a={e.a} b={e.b} />;
    case "case": { const c = findCase(e.caseId); return c ? <CaseCard c={c} /> : null; }
    case "token": { const x = findDemoToken(e.tokenId); return x ? <TokenStrip token={x} /> : null; }
    case "chart": { const x = findDemoToken(e.tokenId); return x ? <div className="relative z-10 rounded-3xl border-2 border-line p-4"><Link href={`/token/${x.id}`} className="mb-2 flex items-center gap-2 font-bold hover:underline"><TokenMark token={x} className="size-8 text-sm" />{x.name} <FactChip fact={x.facts.price} /></Link><PriceChart data={x.history} /></div> : null; }
  }
}
function Photo({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  // Device-made data URLs: next/image has nothing to optimize here.
  return broken ? null : <img src={src} alt={alt} onError={() => setBroken(true)} loading="lazy" className="max-h-[560px] w-full rounded-3xl bg-raised object-cover" />;
}
