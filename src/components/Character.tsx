import type { ReactElement } from "react";
import type { Archetype } from "@/lib/wallet/classify";

export const ARCHETYPE_COLOR: Record<Archetype | "none", string> = {
  diamond: "#6ccbf7", degen: "#ffd84d", swing: "#6fdcab", whale: "#9db4ff", ghost: "#ff79b4", none: "#cdb5d6",
};
const K = "#1b0f24";
const Eyes = (x: number, y: number) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="7" cx="-11" cy="0" fill="#fff" /><circle r="7" cx="11" cy="0" fill="#fff" />
    <circle r="3.4" cx="-9" cy="0" fill={K} /><circle r="3.4" cx="13" cy="0" fill={K} />
  </g>
);
/** Plain SVG only: the same art renders on the page and inside share images. */
const ART: Record<Archetype | "none", ReactElement> = {
  diamond: <g><path d="M32 34H88L106 58 60 108 14 58Z" fill="#fff" /><path d="M60 34H88L106 58 60 108Z" fill="#ffd84d" /><path d="M32 34 42 58 60 34 78 58 88 34M14 58H106" fill="none" stroke={K} strokeWidth="3" />{Eyes(60, 70)}<path d="M52 85q8 6 16 0" fill="none" stroke={K} strokeWidth="3" /></g>,
  degen: <g><rect x="28" y="30" width="64" height="64" rx="14" fill="#fff" transform="rotate(-12 60 62)" /><g transform="rotate(-12 60 62)"><circle cx="44" cy="46" r="6" fill="#ff79b4" /><circle cx="76" cy="78" r="6" fill="#ff79b4" />{Eyes(60, 59)}<path d="M48 76q12 14 22-2" fill={K} /></g><path d="M14 40l10 6M10 62h12M98 100l8 8" stroke={K} strokeWidth="4" strokeLinecap="round" /></g>,
  swing: <g><path d="M22 10H98M30 10 46 84M74 10 90 84" stroke={K} strokeWidth="4" /><rect x="38" y="82" width="60" height="9" rx="4" fill={K} /><circle cx="66" cy="56" r="27" fill="#ff79b4" />{Eyes(66, 52)}<path d="M57 66q9 8 18 0" fill="none" stroke={K} strokeWidth="3" /></g>,
  whale: <g><path d="M12 66q4-32 44-32 36 0 42 30 2-14-8-24 14 0 18 8 6-8 12-6-2 16-12 22-2 34-46 34Q14 98 12 66Z" fill="#1b4e78" /><path d="M14 74q30 14 72 2-6 22-34 22-34 0-38-24Z" fill="#fff" />{Eyes(38, 58)}<path d="M50 28q-2-14-12-14M50 28q2-14 12-14" fill="none" stroke="#1b4e78" strokeWidth="5" strokeLinecap="round" /></g>,
  ghost: <g><path d="M28 104V56a32 32 0 0 1 64 0v48l-11-9-10 9-11-9-11 9-10-9Z" fill="#fff" />{Eyes(58, 58)}<ellipse cx="58" cy="76" rx="5" ry="7" fill={K} /></g>,
  none: <g><circle cx="60" cy="62" r="40" fill="#fff" />{Eyes(60, 54)}<path d="M50 78h20" stroke={K} strokeWidth="4" strokeLinecap="round" /></g>,
};
export function Character({ who, size, className }: { who: Archetype | "none"; size?: number; className?: string }) {
  return <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">{ART[who]}</svg>;
}
