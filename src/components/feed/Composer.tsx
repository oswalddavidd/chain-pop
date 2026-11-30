"use client";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { demoTokens, findDemoToken } from "@/lib/demo/tokens";
import { ME, type Embed } from "@/lib/feed/types";
import { addPost } from "@/lib/social";
import { TokenMark } from "../TokenMark";
import { Avatar, Icon } from "./bits";

const MAX = 500, OPEN = "chainpop:compose";
export const openComposer = () => dispatchEvent(new Event(OPEN));

/** Redrawing shrinks the file and drops its hidden metadata, such as location. */
async function shrink(file: File): Promise<string> {
  const bmp = await createImageBitmap(file), k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c.toDataURL("image/jpeg", 0.78);
}
type Draft = { type: "photo"; src: string; alt: string } | { type: "poll"; options: string[] } | { type: "token" | "chart"; tokenId: string } | null;

export function Composer() {
  const t = useTranslations("compose"), pt = useTranslations("post"), id = useId();
  const [open, setOpen] = useState(false), [text, setText] = useState(""), [att, setAtt] = useState<Draft>(null), [msg, setMsg] = useState(""), [err, setErr] = useState("");
  const area = useRef<HTMLTextAreaElement>(null), file = useRef<HTMLInputElement>(null), box = useRef<HTMLElement>(null);
  useEffect(() => {
    const f = () => { setOpen(true); box.current?.scrollIntoView({ block: "center" }); area.current?.focus({ preventScroll: true }); };
    addEventListener(OPEN, f);
    return () => removeEventListener(OPEN, f);
  }, []);
  const pick = async (f?: File) => {
    if (!f) return;
    setErr("");
    if (f.size > 15e6) return setErr(t("bigImage"));
    try { setAtt({ type: "photo", src: await shrink(f), alt: "" }); } catch { setErr(t("badImage")); }
  };
  const body = text.trim(), options = att?.type === "poll" ? [...new Set(att.options.map((o) => o.trim()).filter(Boolean))] : [];
  const can = att?.type === "poll" ? true : body.length > 0 || !!att;
  const publish = () => {
    if (!can) return;
    if (att?.type === "poll" && (options.length < 2 || !body)) return setErr(t("pollNeeds"));
    const embed: Embed | undefined = att?.type === "poll" ? { type: "poll", options, votes: options.map(() => 0) } : att?.type === "photo" ? { ...att, alt: att.alt.trim() } : att ?? undefined;
    const saved = addPost(body, embed);
    setText(""); setAtt(null); setErr(""); setOpen(false); setMsg(saved ? t("posted") : pt("full"));
  };
  const tool = (k: "photo" | "chart" | "poll" | "token", go: () => void) => (
    <button key={k} type="button" aria-pressed={att?.type === k} onClick={() => { setOpen(true); setErr(""); go(); }} className={`flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-bold ${att?.type === k ? "bg-raised" : "text-mute hover:bg-raised hover:text-ink"}`}><Icon name={k} /><span className="sr-only sm:not-sr-only">{t(k)}</span></button>
  );
  const field = "min-h-12 w-full rounded-2xl border-2 border-line bg-bg px-4";
  return (
    <section ref={box} aria-label={t("new")} className="scroll-mt-24 rounded-[28px] bg-panel p-4 sm:p-5">
      <form onSubmit={(e) => { e.preventDefault(); publish(); }}>
        <div className="flex gap-3"><Avatar handle={ME} />
          <textarea ref={area} id={id} aria-label={t("prompt")} placeholder={t("prompt")} value={text} maxLength={MAX} rows={open ? 3 : 1} onFocus={() => setOpen(true)} onChange={(e) => { setText(e.target.value); setMsg(""); }}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) publish(); }} className="min-w-0 flex-1 resize-none bg-transparent py-2 text-lg outline-none placeholder:text-mute" />
        </div>
        {att && <div className="mt-3 grid gap-2 rounded-3xl border-2 border-line p-3">
          <button type="button" onClick={() => setAtt(null)} className="flex min-h-10 items-center gap-1.5 justify-self-end px-2 text-sm font-bold text-mute hover:text-ink"><Icon name="close" size={17} />{t("remove")}</button>
          {att.type === "photo" && <><img src={att.src} alt="" className="max-h-72 w-full rounded-2xl object-contain" /><input aria-label={t("alt")} placeholder={t("alt")} value={att.alt} maxLength={200} onChange={(e) => setAtt({ ...att, alt: e.target.value })} className={field} /></>}
          {att.type === "poll" && <>{att.options.map((o, i) => <input key={i} aria-label={t("option", { n: i + 1 })} placeholder={t("option", { n: i + 1 })} value={o} maxLength={40} onChange={(e) => setAtt({ ...att, options: att.options.map((x, j) => (j === i ? e.target.value : x)) })} className={field} />)}{att.options.length < 4 && <button type="button" className="min-h-11 justify-self-start px-2 font-bold underline" onClick={() => setAtt({ ...att, options: [...att.options, ""] })}>{t("addOption")}</button>}</>}
          {(att.type === "token" || att.type === "chart") && <label className="flex items-center gap-3"><TokenMark token={findDemoToken(att.tokenId)!} /><select aria-label={t("pick")} value={att.tokenId} onChange={(e) => setAtt({ ...att, tokenId: e.target.value })} className={field}>{demoTokens.map((x) => <option key={x.id} value={x.id}>{x.name} (${x.symbol})</option>)}</select></label>}
        </div>}
        {err && <p role="alert" className="mt-3 font-semibold">{err}</p>}
        <div className="mt-2 flex items-center gap-0.5">
          <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
          {tool("photo", () => file.current?.click())}{tool("chart", () => setAtt({ type: "chart", tokenId: demoTokens[0].id }))}{tool("poll", () => setAtt({ type: "poll", options: ["", ""] }))}{tool("token", () => setAtt({ type: "token", tokenId: demoTokens[0].id }))}
          {open && text.length > MAX - 100 && <span className="tnum ml-auto text-sm text-mute" aria-label={t("left", { n: MAX - text.length })}>{MAX - text.length}</span>}
          <button disabled={!can} className={`btn btn-pink ml-auto disabled:opacity-50`}>{t("publish")}</button>
        </div>
        {open && <p className="mt-2 text-sm text-mute">{t("local")}</p>}
      </form>
      <p role="status" className={msg ? "mt-2 text-sm font-semibold" : "sr-only"}>{msg}</p>
    </section>
  );
}
