import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import { siteUrl } from "./site";
export const CARD = { width: 1200, height: 630 };
/** Share cards keep the dark brand style in both themes, and always say DEMO. */
export async function renderCard({ color, art, title, line, stats, demo, host }: { color: string; art: ReactElement; title: string; line: string; stats: [string, string][]; demo: string; host: string }) {
  const [display, body] = await Promise.all(["display", "body"].map((f) => readFile(join(process.cwd(), `src/assets/${f}.woff`))));
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#1b0f24", color: "#fdf1f7", fontFamily: "Body", padding: 40, gap: 48 }}>
      <div style={{ width: 460, display: "flex", alignItems: "center", justifyContent: "center", background: color, borderRadius: 48 }}>{art}</div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 30 }}><span style={{ fontFamily: "Display" }}>CHAIN POP</span><span style={{ background: "#ffd84d", color: "#1b0f24", borderRadius: 20, padding: "4px 18px", fontSize: 24 }}>{demo}</span></div>
        <div style={{ fontFamily: "Display", fontSize: 62, lineHeight: 1.1, marginTop: 44 }}>{title}</div>
        <div style={{ fontSize: 32, marginTop: 18, lineHeight: 1.3 }}>{line}</div>
        <div style={{ display: "flex", gap: 32, marginTop: "auto" }}>{stats.map(([k, v]) => <div key={k} style={{ display: "flex", flexDirection: "column", flex: 1 }}><span style={{ fontSize: 22, color: "#cdb5d6" }}>{k}</span><span style={{ fontSize: 34 }}>{v}</span></div>)}</div>
        <div style={{ fontSize: 24, color: "#ff79b4", marginTop: 26 }}>{host}</div>
      </div>
    </div>,
    { ...CARD, fonts: [{ name: "Display", data: display }, { name: "Body", data: body }] },
  );
}
export const host = () => new URL(siteUrl()).host;
