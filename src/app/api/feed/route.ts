import { hasLocale } from "next-intl";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { findPost } from "@/lib/demo/posts";
import { buildFeed, page, today } from "@/lib/feed/build";
import { TABS, type FeedItem, type Tab } from "@/lib/feed/types";

const list = (v: string | null) => (v ? v.split(",").slice(0, 100) : []);

/** GET /api/feed?tab&locale&cursor&follow  or  ?ids=a,b */
export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  if (q.has("ids")) {
    const items = list(q.get("ids")).flatMap((id): FeedItem[] => { const post = findPost(id); return post ? [{ key: id, type: "post", post }] : []; });
    return Response.json({ items, next: null });
  }
  const tab = q.get("tab") ?? "forYou", locale = q.get("locale") ?? routing.defaultLocale, cursor = Number(q.get("cursor") ?? 0);
  if (!(TABS as readonly string[]).includes(tab) || !hasLocale(routing.locales, locale) || !Number.isInteger(cursor) || cursor < 0)
    return Response.json({ error: "bad request" }, { status: 400 });
  return Response.json(page(buildFeed(tab as Tab, { lang: locale, follows: list(q.get("follow")), day: today() }), cursor));
}
