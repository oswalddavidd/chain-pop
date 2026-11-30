"use client";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { ME, type Post } from "@/lib/feed/types";
import { num } from "@/lib/format";
import { removePost, toggle, useSocial } from "@/lib/social";
import { Avatar, FollowButton, Icon, profileHref, RichText, useName, useWhen } from "./bits";
import { EmbedView } from "./Embeds";

function Action({ label, count, on, color, onClick, children }: { label: string; count?: number; on?: boolean; color?: string; onClick: () => void; children: ReactNode }) {
  const l = useLocale();
  return (
    <button aria-pressed={on} aria-label={count === undefined ? label : `${label}, ${num(count, l)}`} title={label} onClick={onClick}
      className={`action relative z-10 flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-semibold hover:bg-raised ${on ? "is-on text-ink" : "text-mute"}`} style={on && color ? { ["--hit" as string]: color } : undefined}>
      <span className="action-icon">{children}</span>{count !== undefined && <span className="tnum">{num(count, l)}</span>}
    </button>
  );
}
export function Actions({ post }: { post: Post }) {
  const t = useTranslations("post"), sh = useTranslations("share"), s = useSocial(), l = useLocale();
  const [msg, setMsg] = useState("");
  const has = (k: "likes" | "reposts" | "bookmarks") => s[k].includes(post.id);
  const share = async () => {
    if (post.author === ME) return setMsg(t("shareLocal"));
    const url = new URL(`/${l}/post/${post.id}`, location.origin).href;
    const copy = async () => { try { await navigator.clipboard.writeText(url); setMsg(sh("copied")); } catch { setMsg(url); } };
    if (!navigator.share) return copy();
    try { await navigator.share({ text: t("meta", { name: post.author }), url }); } catch (e) { if ((e as Error).name !== "AbortError") await copy(); }
  };
  return (
    <>
      <div className="mt-3 -mb-1 flex items-center justify-between">
        <Action label={t("like")} count={post.likes + (has("likes") ? 1 : 0)} on={has("likes")} color="#ff79b4" onClick={() => toggle("likes", post.id)}><Icon name="like" filled={has("likes")} /></Action>
        <Link href={`/post/${post.id}#comments`} aria-label={`${t("comment")}, ${num(post.comments.length + (s.comments[post.id]?.length ?? 0), l)}`} title={t("comment")} className="relative z-10 flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-semibold text-mute hover:bg-raised"><Icon name="comment" /><span className="tnum">{num(post.comments.length + (s.comments[post.id]?.length ?? 0), l)}</span></Link>
        <Action label={t("repost")} count={post.reposts + (has("reposts") ? 1 : 0)} on={has("reposts")} color="#6fdcab" onClick={() => toggle("reposts", post.id)}><Icon name="repost" /></Action>
        <Action label={t("save")} on={has("bookmarks")} color="#ffd84d" onClick={() => toggle("bookmarks", post.id)}><Icon name="save" filled={has("bookmarks")} /></Action>
        <Action label={t("share")} onClick={share}><Icon name="share" /></Action>
      </div>
      <p role="status" className={msg ? "relative z-10 mt-2 text-sm break-words text-mute" : "sr-only"}>{msg}</p>
    </>
  );
}
export function PostCard({ post, full }: { post: Post; full?: boolean }) {
  const t = useTranslations("post"), name = useName(), when = useWhen();
  const mine = post.author === ME, dlg = useRef<HTMLDialogElement>(null);
  return (
    <article className="relative rounded-[28px] bg-panel p-4 sm:p-5">
      <header className="flex items-center gap-3">
        <Link href={profileHref(post.author)} className="relative z-10 flex min-w-0 items-center gap-3"><Avatar handle={post.author} /><span className="truncate font-bold hover:underline">{name(post.author)}</span></Link>
        <span className="shrink-0 text-sm text-mute" suppressHydrationWarning>{full ? when(post) : <Link href={`/post/${post.id}`} aria-label={`${t("open")}, ${when(post)}`} className="after:absolute after:inset-0 after:rounded-[28px]">{when(post)}</Link>}</span>
        <span className="ml-auto" />
        {mine ? <button className="relative z-10 min-h-9 rounded-full px-3 text-sm font-bold text-mute hover:text-ink" onClick={() => dlg.current?.showModal()}>{t("delete")}</button> : <FollowButton id={post.author} name={post.author} className="relative z-10" />}
      </header>
      {post.text && <p lang={post.lang} className={`mt-3 whitespace-pre-wrap [overflow-wrap:anywhere] ${!post.embed && post.text.length < 130 ? "text-2xl leading-snug font-semibold" : "text-[17px]"}`}><RichText text={post.text} /></p>}
      {post.embed && <div className="mt-3"><EmbedView post={post} /></div>}
      {mine && <p className="mt-3 text-sm text-mute">{t("local")}</p>}
      <Actions post={post} />
      {mine && <dialog ref={dlg} aria-label={t("confirmDelete")} className="m-auto rounded-[28px] bg-panel p-6 text-ink backdrop:bg-black/60"><p className="mb-4 text-lg font-bold">{t("confirmDelete")}</p><div className="flex gap-2"><button className="btn btn-pink" onClick={() => removePost(post.id)}>{t("delete")}</button><button className="btn btn-line" onClick={() => dlg.current?.close()}>{t("cancel")}</button></div></dialog>}
    </article>
  );
}
