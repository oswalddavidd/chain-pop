import { useTranslations } from "next-intl";
import { Character } from "@/components/Character";
import { Link } from "@/i18n/navigation";
export default function NotFound() {
  const t = useTranslations("notFound");
  return <div className="wrap mt-10 text-center"><Character who="none" className="mx-auto h-40 w-40" /><h1 className="mt-4 text-3xl">{t("title")}</h1><Link href="/" className="btn btn-pink mt-6">{t("back")}</Link></div>;
}
