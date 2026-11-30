"use client";
import { useSyncExternalStore } from "react";
import type { Side } from "./demo/cases";
import { ME, type Embed, type Post } from "./feed/types";

/** Device-only until accounts exist. Nothing here leaves the browser. */
export type LocalPost = { id: string; text: string; at: string; embed?: Embed };
export type LocalComment = { id: string; text: string; at: string };
export type Social = {
  likes: string[]; reposts: string[]; bookmarks: string[]; follows: string[];
  polls: Record<string, number>; verdicts: Record<string, Side>;
  comments: Record<string, LocalComment[]>; posts: LocalPost[];
};
export type ListKey = "likes" | "reposts" | "bookmarks" | "follows";
const KEY = "chainpop.social";
const EMPTY: Social = { likes: [], reposts: [], bookmarks: [], follows: [], polls: {}, verdicts: {}, comments: {}, posts: [] };
let cache: Social | null = null;
const subs = new Set<() => void>();

const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const object = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const isNote = (v: unknown): v is LocalComment => { const x = object(v); return [x.id, x.text, x.at].every((y) => typeof y === "string"); };
const EMBEDS = ["token", "chart", "poll", "photo"];
function cleanPost(v: unknown): LocalPost[] {
  if (!isNote(v)) return [];
  const e = object((v as LocalPost).embed);
  const ok = e.type === "photo" ? typeof e.src === "string" && e.src.startsWith("data:image/") : e.type === "poll" ? strings(e.options).length >= 2 && Array.isArray(e.votes) : typeof e.tokenId === "string";
  return [{ id: v.id, text: v.text, at: v.at, embed: ok && EMBEDS.includes(String(e.type)) ? (v as LocalPost).embed : undefined }];
}
/** Storage can hold anything, so every field is checked before use. */
export function parseSocial(raw: string | null): Social {
  let o: Record<string, unknown> = {};
  try { o = object(JSON.parse(raw ?? "{}")); } catch { /* start fresh */ }
  return {
    likes: strings(o.likes), reposts: strings(o.reposts), bookmarks: strings(o.bookmarks), follows: strings(o.follows),
    polls: Object.fromEntries(Object.entries(object(o.polls)).filter(([, x]) => Number.isInteger(x))) as Record<string, number>,
    verdicts: Object.fromEntries(Object.entries(object(o.verdicts)).filter(([, x]) => x === "a" || x === "b")) as Record<string, Side>,
    comments: Object.fromEntries(Object.entries(object(o.comments)).map(([k, x]) => [k, Array.isArray(x) ? x.filter(isNote) : []])),
    posts: Array.isArray(o.posts) ? o.posts.flatMap(cleanPost) : [],
  };
}
function read(): Social {
  if (!cache) { let raw: string | null = null; try { raw = localStorage.getItem(KEY); } catch { /* blocked */ } cache = parseSocial(raw); }
  return cache;
}
/** Returns false when the browser could not save (full or blocked): the change still lasts for this visit. */
function write(patch: Partial<Social>): boolean {
  cache = { ...read(), ...patch };
  let saved = true;
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { saved = false; }
  subs.forEach((f) => f());
  return saved;
}
const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) { cache = null; subs.forEach((f) => f()); } };
function subscribe(f: () => void) {
  if (subs.size === 0) addEventListener("storage", onStorage);
  subs.add(f);
  return () => { subs.delete(f); if (subs.size === 0) removeEventListener("storage", onStorage); };
}
export const useSocial = () => useSyncExternalStore(subscribe, read, () => EMPTY);
const noSub = () => () => {};
/** False on the server and during hydration, true after. */
export const useReady = () => useSyncExternalStore(noSub, () => true, () => false);

export const toggle = (k: ListKey, id: string) => { const xs = read()[k]; write({ [k]: xs.includes(id) ? xs.filter((x) => x !== id) : [id, ...xs] }); };
export const answerPoll = (id: string, i: number) => write({ polls: { ...read().polls, [id]: i } });
export const castVerdict = (id: string, side: Side) => write({ verdicts: { ...read().verdicts, [id]: side } });
const uid = () => `local-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const addPost = (text: string, embed?: Embed) => write({ posts: [{ id: uid(), text, at: new Date().toISOString(), embed }, ...read().posts] });
export function removePost(id: string) {
  const s = read(), drop = (xs: string[]) => xs.filter((x) => x !== id), { [id]: _c, ...comments } = s.comments, { [id]: _p, ...polls } = s.polls;
  write({ posts: s.posts.filter((p) => p.id !== id), likes: drop(s.likes), reposts: drop(s.reposts), bookmarks: drop(s.bookmarks), comments, polls });
}
export const addComment = (post: string, text: string) => write({ comments: { ...read().comments, [post]: [...(read().comments[post] ?? []), { id: uid(), text, at: new Date().toISOString() }] } });
export const removeComment = (post: string, id: string) => write({ comments: { ...read().comments, [post]: (read().comments[post] ?? []).filter((c) => c.id !== id) } });
export const asPost = (p: LocalPost): Post => ({ ...p, author: ME, likes: 0, reposts: 0, comments: [] });
