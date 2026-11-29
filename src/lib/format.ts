const TAG: Record<string, string> = { en: "en-US", id: "id-ID" };
const tag = (l: string) => TAG[l] ?? "en-US";
export const usd = (n: number, l: string) =>
  n >= 10000
    ? new Intl.NumberFormat(tag(l), { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(n)
    : new Intl.NumberFormat(tag(l), { style: "currency", currency: "USD", minimumFractionDigits: n >= 1 ? 2 : 0, maximumSignificantDigits: n < 1 ? 3 : undefined, maximumFractionDigits: n >= 1 ? 2 : undefined }).format(n);
export const num = (n: number, l: string) =>
  new Intl.NumberFormat(tag(l), n >= 10000 ? { notation: "compact", maximumFractionDigits: 1 } : { maximumFractionDigits: 1 }).format(n);
export const day = (iso: string, l: string, withYear = true) =>
  new Intl.DateTimeFormat(tag(l), { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" }).format(new Date(iso));
