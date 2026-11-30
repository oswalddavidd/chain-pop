import type { DemoToken } from "@/lib/demo/tokens";
export function TokenMark({ token, className = "size-12 text-xl" }: { token: DemoToken; className?: string }) {
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-display text-dk ${className}`} style={{ background: token.hue }}>{token.symbol[0]}</span>;
}
