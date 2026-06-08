import { DIFFICULTY_META, SITE_URL } from "./constants";
import { wordDifficultyMap } from "./puzzle";
import type { Difficulty, Guess, Puzzle } from "./types";

/** "2026-06-09" -> "09/06/2026" */
export function formatShareDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

/** The difficulty each word in each guess actually belonged to. */
export function guessDifficultyRows(
  puzzle: Puzzle,
  guesses: readonly Guess[]
): Difficulty[][] {
  const wd = wordDifficultyMap(puzzle);
  return guesses.map((guess) =>
    guess.map((word) => wd.get(word) ?? 1)
  );
}

/**
 * Spoiler-free Wordle-style result: a header line, one row of 4 colored
 * squares per guess (colored by the group each word truly belongs to), then
 * the site link. No words, no category names.
 */
export function buildShareText(
  puzzle: Puzzle,
  guesses: readonly Guess[],
  url: string = SITE_URL
): string {
  const header = `Benang Merah ${formatShareDate(puzzle.puzzle_date)}`;
  const rows = guessDifficultyRows(puzzle, guesses).map((row) =>
    row.map((d) => DIFFICULTY_META[d].emoji).join("")
  );
  return [header, ...rows, url].join("\n");
}

export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

/** Share via the Web Share API when available, else copy to clipboard. */
export async function shareResult(text: string): Promise<ShareOutcome> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ text });
      return "shared";
    } catch (err) {
      // User dismissed the share sheet — don't fall back to clipboard.
      if (err instanceof DOMException && err.name === "AbortError") {
        return "cancelled";
      }
      // Other failures: fall through to clipboard.
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    // Legacy fallback for older / insecure-context browsers.
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok ? "copied" : "failed";
    } catch {
      return "failed";
    }
  }
}
