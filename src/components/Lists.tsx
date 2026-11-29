import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { DemoToken } from "@/lib/demo/tokens";
import { demoWallets, type DemoWallet } from "@/lib/demo/wallets";
import { usd } from "@/lib/format";
import { classify } from "@/lib/wallet/classify";
import { ARCHETYPE_COLOR, Character } from "./Character";

export function TokenMark({ token, className = "size-12 text-xl" }: { token: DemoToken; className?: string }) {
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-display text-dk ${className}`} style={{ background: token.hue }}>{token.symbol[0]}</span>;
}
export function TokenList({ tokens }: { tokens: DemoToken[] }) {
  const l = useLocale(), d = useTranslations("truth");
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {tokens.map((t) => (
        <li key={t.id}><Link href={`/token/${t.id}`} className="flex items-center gap-3 rounded-2xl bg-panel p-4 transition-colors hover:bg-raised">
          <TokenMark token={t} /><span className="min-w-0"><span className="block truncate font-bold">{t.name}</span><span className="text-sm text-mute">${t.symbol}</span></span>
          <span className="ml-auto text-right"><span className="tnum block font-semibold">{usd(t.facts.price.value!, l)}</span><span className="text-sm text-mute">{d("demo")}</span></span>
        </Link></li>
      ))}
    </ul>
  );
}
export function WalletPicker({ href, except }: { href: (w: DemoWallet) => string; except?: string }) {
  const t = useTranslations("archetype");
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {demoWallets.filter((w) => w.id !== except).map((w) => {
        const c = classify(w.metrics), who = c.kind === "match" ? c.archetype : "none";
        return (
          <li key={w.id}><Link href={href(w)} className="on-color flex h-full flex-col items-center rounded-3xl p-4 text-center text-dk transition-transform hover:-translate-y-1" style={{ background: ARCHETYPE_COLOR[who] }}>
            <Character who={who} className="h-24 w-24" /><span className="mt-2 font-display">{t(`${who}.name`)}</span><span className="mt-1 text-sm font-semibold">{w.name}</span>
          </Link></li>
        );
      })}
    </ul>
  );
}
