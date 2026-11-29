import { getTranslations, setRequestLocale } from "next-intl/server";
import Form from "next/form";
import { TokenList } from "@/components/Lists";
import { searchTokens } from "@/lib/demo/tokens";
export default async function Tokens({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string | string[] }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const raw = (await searchParams).q, q = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 64), t = await getTranslations("token"), hits = searchTokens(q);
  return (
    <div className="wrap mt-6">
      <h1 className="text-4xl">{t("title")}</h1><p className="mt-2 text-lg text-mute">{t("lead")}</p>
      <Form action={`/${locale}/token`} role="search" className="my-6 flex max-w-xl gap-2 rounded-full bg-panel p-2">
        <input name="q" key={q} defaultValue={q} aria-label={t("search")} placeholder={t("search")} className="min-w-0 flex-1 rounded-full bg-transparent px-4" /><button className="btn btn-pink">{(await getTranslations("scan"))("go")}</button>
      </Form>
      {hits.length ? <TokenList tokens={hits} /> : <p>{t("noResults", { q })}</p>}
    </div>
  );
}
