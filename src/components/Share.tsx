"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";

export function Share({ text, path, image }: { text: string; path: string; image?: string }) {
  const t = useTranslations("share");
  const [msg, setMsg] = useState("");
  const url = () => new URL(path, location.origin).href;
  const open = (u: string) => window.open(u, "_blank", "noopener,noreferrer");
  const copy = async () => { try { await navigator.clipboard.writeText(url()); setMsg(t("copied")); } catch { setMsg(t("copyFail")); } };
  const native = async () => {
    if (!navigator.share) return copy();
    try { await navigator.share({ text, url: url() }); } catch (e) { if ((e as Error).name !== "AbortError") await copy(); }
  };
  return (
    <section aria-label={t("title")}>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-pink" onClick={native}>{t("native")}</button>
        <button className="btn btn-line" onClick={() => open(`https://x.com/intent/post?${new URLSearchParams({ text, url: url() })}`)}>X</button>
        <button className="btn btn-line" onClick={() => open(`https://t.me/share/url?${new URLSearchParams({ url: url(), text })}`)}>Telegram</button>
        <button className="btn btn-line" onClick={copy}>{t("copy")}</button>
        {image && <a className="btn btn-line" href={image} download="chain-pop.png">{t("image")}</a>}
      </div>
      <p role="status" className="mt-2 min-h-6 text-sm text-mute">{msg}</p>
    </section>
  );
}
