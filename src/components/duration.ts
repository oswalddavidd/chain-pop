import { useTranslations } from "next-intl";
/** Under a day reads in hours; whole days after that. */
export function useDuration() {
  const t = useTranslations("wallet");
  return (days: number) => (days < 1 ? t("hours", { n: Math.max(1, Math.round(days * 24)) }) : t("days", { n: Math.round(days) }));
}
