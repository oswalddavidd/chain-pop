import type { SceneId } from "@/lib/feed/types";
import type { Archetype } from "@/lib/wallet/classify";
import { Character } from "../Character";

const K = "#1b0f24";
const At = ({ who, x, y, s, r = 0 }: { who: Archetype; x: number; y: number; s: number; r?: number }) => <g transform={`translate(${x} ${y}) rotate(${r} ${s / 2} ${s / 2})`}><Character who={who} size={s} /></g>;
const dots = (n: number) => Array.from({ length: n }, (_, i) => ({ x: (i * 137) % 620 + 10, y: (i * 89) % 320 + 12, c: ["#fff", "#ffd84d", "#6fdcab", "#1b0f24"][i % 4], r: (i * 53) % 180 }));
const SCENE: Record<SceneId, { bg: string; art: React.ReactElement }> = {
  queue: { bg: "#ffd84d", art: <><path d="M0 285H640V360H0Z" fill="#ff79b4" /><path d="M470 285V80a80 80 0 0 1 160 0V285Z" fill="#6b3fa0" /><path d="M490 285V86a60 60 0 0 1 120 0V285Z" fill="#1b0f24" /><circle cx="506" cy="190" r="7" fill="#ffd84d" /><path d="M448 310V190M448 205q-45 60-96 0M352 310V190" stroke={K} strokeWidth="10" fill="none" strokeLinecap="round" /><At who="ghost" x={-6} y={84} s={220} /><At who="degen" x={160} y={96} s={220} r={-6} /><At who="diamond" x={450} y={130} s={200} /></> },
  pool: { bg: "#9db4ff", art: <><circle cx="545" cy="75" r="44" fill="#ffd84d" /><path d="M0 220q40-34 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0V360H0Z" fill="#3a6fd8" /><At who="whale" x={190} y={50} s={260} r={-6} /><At who="degen" x={40} y={180} s={110} r={18} /><At who="swing" x={500} y={170} s={120} r={-14} /><path d="M0 300q40-26 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0V360H0Z" fill="#6ccbf7" /></> },
  nap: { bg: "#432c73", art: <><circle cx="530" cy="80" r="46" fill="#ffd84d" /><circle cx="510" cy="68" r="42" fill="#432c73" /><At who="degen" x={200} y={60} s={230} r={-16} /><path d="M90 230q230-60 460 0V360H90Z" fill="#ff79b4" />{[130, 190, 250, 310, 370, 430, 490].map((x, i) => <g key={x}><path d={`M${x + 8} ${250 - (i % 3) * 8}v70`} stroke={K} strokeWidth="4" /><rect x={x} y={260 - (i % 3) * 8} width="16" height="44" rx="4" fill={i % 2 ? "#6fdcab" : "#ffd84d"} /></g>)}<text x="420" y="120" fontSize="52" fontWeight="800" fill="#fff">z z</text></> },
  swing: { bg: "#6fdcab", art: <><circle cx="90" cy="300" r="120" fill="#4bbf8d" /><circle cx="560" cy="330" r="150" fill="#4bbf8d" /><At who="swing" x={190} y={20} s={280} r={12} /><g transform="translate(470 190)"><path d="M0 0h70v50a24 24 0 0 1-24 24H24A24 24 0 0 1 0 50Z" fill="#fff" /><path d="M70 12h14a14 14 0 0 1 0 30H70" fill="none" stroke="#fff" strokeWidth="9" /><path d="M18-14q8-12 0-24M42-14q8-12 0-24" stroke={K} strokeWidth="5" fill="none" strokeLinecap="round" /></g></> },
  party: { bg: "#ff79b4", art: <>{dots(46).map((d, i) => <rect key={i} x={d.x} y={d.y} width="14" height="8" rx="2" fill={d.c} transform={`rotate(${d.r} ${d.x} ${d.y})`} />)}<At who="whale" x={10} y={150} s={180} /><At who="ghost" x={150} y={90} s={150} r={-8} /><At who="diamond" x={260} y={150} s={170} /><At who="degen" x={390} y={90} s={150} r={14} /><At who="swing" x={480} y={160} s={160} /></> },
};
export function Scene({ scene, alt }: { scene: SceneId; alt: string }) {
  return <svg viewBox="0 0 640 360" role="img" aria-label={alt} className="block h-auto w-full rounded-3xl" style={{ background: SCENE[scene].bg }}>{SCENE[scene].art}</svg>;
}
