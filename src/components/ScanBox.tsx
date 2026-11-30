"use client";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { isSolanaAddress } from "@/lib/address";
import { searchTokens } from "@/lib/demo/tokens";
import { findDemoWallet } from "@/lib/demo/wallets";

/** One box: wallet, token address, or token name. */
export function ScanBox() {
  const t = useTranslations("scan"), router = useRouter(), id = useId();
  const [q, setQ] = useState(""), [bad, setBad] = useState(false);
  return (
    <form noValidate onSubmit={(e) => {
      e.preventDefault();
      const v = q.trim();
      if (!v) return setBad(true);
      if (findDemoWallet(v) || isSolanaAddress(v)) return router.push(`/wallet/${v}`);
      const hits = searchTokens(v);
      if (hits.length === 1) return router.push(`/token/${hits[0].id}`);
      if (hits.length > 1) return router.push(`/token?q=${encodeURIComponent(v)}`);
      setBad(true);
    }}>
      <label htmlFor={id} className="sr-only">{t("label")}</label>
      <div className="flex gap-2 rounded-full bg-dk p-2 focus-within:ring-3 focus-within:ring-white">
        <input id={id} value={q} onChange={(e) => { setQ(e.target.value); setBad(false); }} placeholder={t("placeholder")} autoComplete="off" autoCapitalize="off" spellCheck={false}
          aria-invalid={bad} aria-describedby={bad ? `${id}-e` : undefined}
          className="min-w-0 flex-1 text-ellipsis bg-transparent px-4 text-white outline-none placeholder:text-[#cdb5d6]" />
        <button className="btn shrink-0 bg-lemon text-dk">{t("go")}</button>
      </div>
      {bad && <p id={`${id}-e`} role="alert" className="mt-2 rounded-xl bg-dk px-4 py-2 text-white">{t("invalid")}</p>}
    </form>
  );
}
