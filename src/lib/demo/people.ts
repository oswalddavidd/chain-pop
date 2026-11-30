import type { Archetype } from "../wallet/classify";
/** INVENTED people. Points measure activity (face-offs, badges, votes), never profit. */
export type Person = { handle: string; archetype: Archetype; walletId: string; faceoffs: number; badges: number; votes: number };
export const people: Person[] = [
  { handle: "demo_rani", archetype: "swing", walletId: "demo-metronome", faceoffs: 14, badges: 5, votes: 31 },
  { handle: "demo_otto", archetype: "degen", walletId: "demo-sparky", faceoffs: 22, badges: 2, votes: 18 },
  { handle: "demo_sari", archetype: "diamond", walletId: "demo-stone", faceoffs: 6, badges: 4, votes: 40 },
  { handle: "demo_kai", archetype: "whale", walletId: "demo-bigblue", faceoffs: 9, badges: 3, votes: 12 },
  { handle: "demo_boo", archetype: "ghost", walletId: "demo-whoosh", faceoffs: 1, badges: 1, votes: 2 },
  { handle: "demo_lia", archetype: "diamond", walletId: "demo-lantern", faceoffs: 4, badges: 3, votes: 27 },
  { handle: "demo_bimo", archetype: "degen", walletId: "demo-jitter", faceoffs: 17, badges: 2, votes: 35 },
  { handle: "demo_noor", archetype: "swing", walletId: "demo-drift", faceoffs: 8, badges: 2, votes: 22 },
];
export const points = (p: Person) => p.faceoffs * 10 + p.badges * 15 + p.votes * 2;
export const ranked = () => [...people].sort((a, b) => points(b) - points(a));
export const findPerson = (h: string) => people.find((p) => p.handle === h);
