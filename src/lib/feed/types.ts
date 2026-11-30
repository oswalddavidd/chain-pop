export type Lang = "en" | "id";
export type Text = Record<Lang, string>;

/** Original drawings made from the cast, so demo posts never borrow anyone's images. */
export type SceneId = "queue" | "pool" | "nap" | "swing" | "party";
export type Embed =
  | { type: "token" | "chart"; tokenId: string }
  | { type: "wallet"; walletId: string }
  | { type: "versus"; a: string; b: string }
  | { type: "case"; caseId: string }
  | { type: "poll"; options: string[]; votes: number[] }
  | { type: "scene"; scene: SceneId; alt: string }
  | { type: "photo"; src: string; alt: string };

export type Comment = { author: string; text: string; lang: Lang };
export type Post = {
  id: string;
  /** Demo handle, or ME for a post written on this device. */
  author: string;
  /** Posts stay in the language they were written in. */
  lang?: Lang;
  text: string;
  /** Demo posts carry a fixed age in minutes; device posts a real timestamp. */
  ago?: number;
  at?: string;
  likes: number;
  reposts: number;
  comments: Comment[];
  embed?: Embed;
};
export const ME = "you";

export const TABS = ["forYou", "following", "trending"] as const;
export type Tab = (typeof TABS)[number];
export type DiscussionRef = { id: string; author: string; text: string; lang?: Lang; comments: number };
export type FeedItem = { key: string } & (
  | { type: "post"; post: Post }
  | { type: "court"; caseId: string }
  | { type: "wallet"; walletId: string }
  | { type: "token"; tokenId: string }
  | { type: "discussions"; posts: DiscussionRef[] }
  | { type: "people" }
);
export type Page = { items: FeedItem[]; next: number | null };
