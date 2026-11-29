import { isSolanaAddress } from "./address";
import { findDemoToken, type DemoToken } from "./demo/tokens";
import { findDemoWallet, type DemoWallet } from "./demo/wallets";

/**
 * The only door to chain data. A live adapter (Helius + Birdeye) replaces the
 * "not-connected" branches. Until then a real address gets an honest "not
 * connected" answer, never invented numbers.
 */
export type Lookup<T> = { kind: "found"; data: T } | { kind: "not-connected" } | { kind: "invalid" };

const lookup = <T>(id: string, find: (id: string) => T | undefined): Lookup<T> => {
  const data = find(id);
  if (data) return { kind: "found", data };
  return isSolanaAddress(id) ? { kind: "not-connected" } : { kind: "invalid" };
};
export const getWallet = async (id: string): Promise<Lookup<DemoWallet>> => lookup(id, findDemoWallet);
export const getToken = async (id: string): Promise<Lookup<DemoToken>> => lookup(id, findDemoToken);
