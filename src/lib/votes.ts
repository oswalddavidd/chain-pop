"use client";
import { useSyncExternalStore } from "react";
export type Choice = "pop" | "flop";
export type Votes = Record<string, { choice: Choice; at: string }>;
const KEY = "chainpop.votes", EMPTY: Votes = {};
let cache: Votes | null = null;
const subs = new Set<() => void>();
function read(): Votes {
  if (cache) return cache;
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    cache = Object.fromEntries(Object.entries(p && typeof p === "object" ? p : {}).filter(([, v]) => ["pop", "flop"].includes((v as { choice?: string })?.choice ?? ""))) as Votes;
  } catch { cache = {}; }
  return cache;
}
function write(v: Votes) {
  cache = v;
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked: keep in memory */ }
  subs.forEach((f) => f());
}
const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) { cache = null; subs.forEach((f) => f()); } };
function subscribe(f: () => void) {
  if (subs.size === 0) addEventListener("storage", onStorage);
  subs.add(f);
  return () => { subs.delete(f); if (subs.size === 0) removeEventListener("storage", onStorage); };
}
export const useVotes = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const castVote = (id: string, choice: Choice) => write({ ...read(), [id]: { choice, at: new Date().toISOString() } });
export const clearVotes = () => write({});
