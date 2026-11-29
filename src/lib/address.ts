const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

/** A Solana public key is base58 that decodes to exactly 32 bytes. */
export function isSolanaAddress(input: string): boolean {
  if (input.length < 32 || input.length > 44) return false;
  let n = 0n;
  for (const ch of input) {
    const i = ALPHABET.indexOf(ch);
    if (i < 0) return false;
    n = n * 58n + BigInt(i);
  }
  let bytes = 0;
  for (; n > 0n; n >>= 8n) bytes++;
  for (const ch of input) {
    if (ch !== "1") break;
    bytes++;
  }
  return bytes === 32;
}

export const shortAddress = (a: string) => (isSolanaAddress(a) ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);
