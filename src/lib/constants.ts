import type { Difficulty } from "./types";

export const MAX_MISTAKES = 4;
export const GROUP_SIZE = 4;
export const GROUP_COUNT = 4;

/** The site URL used in the share text. Override via NEXT_PUBLIC_SITE_URL. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://benangmerah.app";

export interface DifficultyMeta {
  /** Indonesian difficulty label. */
  label: string;
  /** Colored square for the share grid. */
  emoji: string;
  /** Distinct shape for colorblind mode (not color-dependent). */
  symbol: string;
  /** Tailwind background class (static so JIT picks it up). */
  bg: string;
  /** Tailwind text-color class for content on the background. */
  fg: string;
}

export const DIFFICULTY_META: Record<Difficulty, DifficultyMeta> = {
  1: { label: "Mudah", emoji: "🟨", symbol: "●", bg: "bg-mudah", fg: "text-mudah-fg" },
  2: { label: "Sedang", emoji: "🟩", symbol: "▲", bg: "bg-sedang", fg: "text-sedang-fg" },
  3: { label: "Sulit", emoji: "🟦", symbol: "■", bg: "bg-sulit", fg: "text-sulit-fg" },
  4: { label: "Rumit", emoji: "🟪", symbol: "◆", bg: "bg-rumit", fg: "text-rumit-fg" },
};
