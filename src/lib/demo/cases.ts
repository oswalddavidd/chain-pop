import type { Text } from "../feed/types";
import type { CheckKey } from "./tokens";

/**
 * INVENTED cases about INVENTED tokens and wallets. A verdict is a count of
 * opinions. It never changes a token's checks, and nothing can be staked on it.
 */
export type Side = "a" | "b";
export type Case = {
  id: string; open: boolean; hoursLeft: number; tokenId: string; exhibits: CheckKey[]; hue: string;
  question: Text; side: Record<Side, Text>;
  arguments: { side: Side; author: string; text: Text }[];
  votes: Record<Side, number>;
};
export const cases: Case[] = [
  { id: "angkot-seats", open: true, hoursLeft: 9, tokenId: "demo-angkot", exhibits: ["concentration", "liquidity"], hue: "#6ccbf7",
    question: { en: "Ten wallets hold 47% of Moon Angkot. Crowded ride or closed club?", id: "Sepuluh wallet pegang 47% Moon Angkot. Angkot penuh atau klub tertutup?" },
    side: { a: { en: "Crowded ride", id: "Angkot penuh" }, b: { en: "Closed club", id: "Klub tertutup" } },
    arguments: [
      { side: "a", author: "demo_otto", text: { en: "Young tokens start lopsided. Check again in a month before calling it a club.", id: "Token muda memang awalnya berat sebelah. Cek lagi sebulan, baru bilang klub." } },
      { side: "b", author: "demo_sari", text: { en: "The top 10 share went up 5.8 points in 30 days. That's walking the wrong way.", id: "Porsi 10 teratas naik 5,8 poin dalam 30 hari. Itu jalannya ke arah yang salah." } },
    ], votes: { a: 214, b: 377 } },
  { id: "noodle-mint", open: true, hoursLeft: 21, tokenId: "demo-noodle", exhibits: ["mint", "concentration"], hue: "#ffd84d",
    question: { en: "Noodle Protocol can still mint, but only through a multisig. Fair kitchen rules?", id: "Noodle Protocol masih bisa cetak token, tapi lewat multisig. Aturan dapur yang wajar?" },
    side: { a: { en: "Fair rules", id: "Wajar" }, b: { en: "Lock the kitchen", id: "Kunci dapurnya" } },
    arguments: [
      { side: "a", author: "demo_rani", text: { en: "Several people have to sign. That's different from one person with a printer.", id: "Harus beberapa orang yang tanda tangan. Beda sama satu orang pegang mesin cetak." } },
      { side: "b", author: "demo_lia", text: { en: "If nobody plans to use it, giving it up costs nothing.", id: "Kalau memang nggak mau dipakai, melepasnya gratis." } },
    ], votes: { a: 301, b: 288 } },
  { id: "toast-name", open: true, hoursLeft: 33, tokenId: "demo-toast", exhibits: ["metadata"], hue: "#ff79b4",
    question: { en: "Grumpy Toaster can still change its name and face. Charming or suspicious?", id: "Grumpy Toaster masih bisa ganti nama dan muka. Lucu atau mencurigakan?" },
    side: { a: { en: "Charming", id: "Lucu" }, b: { en: "Suspicious", id: "Mencurigakan" } },
    arguments: [
      { side: "a", author: "demo_bimo", text: { en: "A toaster is allowed a makeover.", id: "Pemanggang roti juga boleh makeover." } },
      { side: "b", author: "demo_noor", text: { en: "A new name and picture can make an old token look like a different one.", id: "Nama dan gambar baru bisa bikin token lama kelihatan seperti token lain." } },
    ], votes: { a: 420, b: 233 } },
  { id: "quack-laser", open: false, hoursLeft: 0, tokenId: "demo-quack", exhibits: ["mint", "freeze", "tax"], hue: "#6fdcab",
    question: { en: "Laser Duck: misunderstood bird, or a pond you can't swim out of?", id: "Laser Duck: bebek yang disalahpahami, atau kolam yang nggak ada jalan keluarnya?" },
    side: { a: { en: "Misunderstood", id: "Disalahpahami" }, b: { en: "No way out", id: "Nggak ada jalan keluar" } },
    arguments: [
      { side: "b", author: "demo_kai", text: { en: "One wallet can freeze any holder. Read that line twice.", id: "Satu wallet bisa membekukan siapa pun. Baca kalimat itu dua kali." } },
      { side: "a", author: "demo_otto", text: { en: "I just like the duck.", id: "Aku cuma suka bebeknya." } },
    ], votes: { a: 58, b: 941 } },
];
export const findCase = (id: string) => cases.find((c) => c.id === id);
