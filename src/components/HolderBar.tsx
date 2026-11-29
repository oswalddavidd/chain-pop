import { useTranslations } from "next-intl";
const C = { pools: "var(--c1)", top10: "var(--c2)", others: "var(--c3)" } as const;
export function HolderBar({ holders }: { holders: { pools: number; top10: number; others: number } }) {
  const t = useTranslations("token.holder"), keys = ["pools", "top10", "others"] as const;
  return (
    <div>
      <div className="flex h-6 gap-0.5 overflow-hidden rounded-md" aria-hidden="true">
        {keys.map((k) => <div key={k} title={`${t(k)}: ${holders[k]}%`} style={{ width: `${holders[k]}%`, background: C[k] }} />)}
      </div>
      <ul className="mt-3 grid gap-1.5">
        {keys.map((k) => <li key={k} className="flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: C[k] }} /><span>{t(k)}</span><span className="tnum ml-auto font-semibold">{holders[k]}%</span></li>)}
      </ul>
    </div>
  );
}
