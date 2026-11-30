/** Small helpers the browser needs; kept apart from build.ts so it never downloads every post. */
export const walletKey = (id: string) => `wallet:${id}`;
export const tagsIn = (text: string) => [...text.matchAll(/(?<![\p{L}\p{N}_])#([\p{L}\p{N}_]+)/gu)].map((m) => m[1].toLowerCase());
export const mentions = (text: string, symbol: string) => [...text.matchAll(/\$([A-Za-z][A-Za-z0-9]*)/g)].some((m) => m[1].toUpperCase() === symbol.toUpperCase());
