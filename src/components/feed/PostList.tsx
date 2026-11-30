"use client";
import type { Post } from "@/lib/feed/types";
import { mentions, tagsIn } from "@/lib/feed/text";
import { asPost, useSocial } from "@/lib/social";
import { PostCard } from "./PostCard";

/** Published posts, plus this device's own posts on the same subject. */
export function PostList({ posts, about, empty }: { posts: Post[]; about?: { tag?: string; token?: { id: string; symbol: string } }; empty: string }) {
  const own = useSocial().posts.filter((p) => (about?.tag && tagsIn(p.text).includes(about.tag)) || (about?.token && (mentions(p.text, about.token.symbol) || (p.embed && "tokenId" in p.embed && p.embed.tokenId === about.token.id)))).map(asPost);
  const all = [...own, ...posts];
  return all.length ? <ul className="grid grid-cols-1 gap-4">{all.map((p) => <li key={p.id} className="feed-item"><PostCard post={p} /></li>)}</ul> : <p className="text-mute">{empty}</p>;
}
