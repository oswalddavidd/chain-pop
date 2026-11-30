import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";
import { CaseCard } from "@/components/feed/Verdict";
import { cases } from "@/lib/demo/cases";

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  return { title: (await getTranslations({ locale: (await params).locale, namespace: "court" }))("title") };
}
export default function Court({ params }: P) {
  setRequestLocale(use(params).locale);
  const t = useTranslations("court");
  return (
    <div className="wrap mt-6">
      <h1 className="text-4xl">{t("title")}</h1><p className="mt-2 text-lg text-mute">{t("lead")}</p>
      {([true, false] as const).map((open) => (
        <section key={String(open)} className="mt-8"><h2 className="mb-4 text-2xl">{t(open ? "open" : "closed")}</h2>
          <ul className="grid items-start gap-4 md:grid-cols-2">{cases.filter((c) => c.open === open).map((c) => <li key={c.id}><CaseCard c={c} quiet /></li>)}</ul></section>
      ))}
      <p className="mt-6 max-w-[62ch] text-sm text-mute">{t("note")}</p>
    </div>
  );
}
