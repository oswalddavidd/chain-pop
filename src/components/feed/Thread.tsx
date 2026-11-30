"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { ME, type Post } from "@/lib/feed/types";
import { addComment, asPost, removeComment, useReady, useSocial } from "@/lib/social";
import { Avatar, profileHref, RichText, useName, useWhen } from "./bits";
import { PostCard } from "./PostCard";

/** `post` is null for something written on this device, which only the browser knows about. */
export function Thread({ id, post }: { id: string; post: Post | null }) {
  const t = useTranslations("post"), name = useName(), when = useWhen(), s = useSocial(), ready = useReady();
  const [text, setText] = useState(""), [msg, setMsg] = useState("");
  const own = s.posts.find((p) => p.id === id), shown = post ?? (own && asPost(own));
  if (!shown) return <p className="rounded-[28px] bg-panel p-6 text-lg">{ready ? t("gone") : "…"}</p>;
  const mine = s.comments[id] ?? [];
  const send = () => { const v = text.trim(); if (!v) return; const ok = addComment(id, v); setText(""); setMsg(ok ? "" : t("full")); };
  return (
    <>
      <PostCard post={shown} full />
      <section id="comments" aria-label={t("comments")} className="mt-6 scroll-mt-6">
        <h2 className="text-xl">{t("comments")}</h2>
        <form className="mt-3 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <textarea aria-label={t("write")} placeholder={t("write")} value={text} maxLength={300} rows={1} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} className="field-auto min-h-12 min-w-0 flex-1 resize-none rounded-3xl border-2 border-line bg-panel px-4 py-2.5" />
          <button disabled={!text.trim()} className="btn btn-pink disabled:opacity-50">{t("send")}</button>
        </form>
        <p role="status" className={msg ? "mt-2 text-sm" : "sr-only"}>{msg}</p>
        {shown.comments.length + mine.length === 0 ? <p className="mt-4 text-mute">{t("firstComment")}</p> : (
          <ul className="mt-4 grid gap-4">
            {shown.comments.map((c, i) => <li key={i} className="flex gap-3"><Avatar handle={c.author} className="size-9" /><div className="min-w-0"><Link href={profileHref(c.author)} className="font-bold hover:underline">{name(c.author)}</Link><p lang={c.lang} className="[overflow-wrap:anywhere]"><RichText text={c.text} /></p></div></li>)}
            {mine.map((c) => <li key={c.id} className="flex gap-3"><Avatar handle={ME} className="size-9" /><div className="min-w-0"><p><b>{name(ME)}</b> <span className="text-sm text-mute">{when(c)}. {t("local")}</span> <button className="min-h-9 px-2 text-sm font-bold text-mute underline" onClick={() => removeComment(id, c.id)}>{t("delete")}</button></p><p className="whitespace-pre-wrap [overflow-wrap:anywhere]"><RichText text={c.text} /></p></div></li>)}
          </ul>
        )}
      </section>
    </>
  );
}
