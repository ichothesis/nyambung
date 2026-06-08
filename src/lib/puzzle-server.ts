import { todayWIB } from "./date";
import { SAMPLE_PUZZLE } from "./puzzle";
import { getServerSupabase } from "./supabase/server";
import type { Puzzle, PuzzleGroup } from "./types";

interface PuzzleRow {
  puzzle_date: string;
  groups: PuzzleGroup[];
}

function isValidGroups(groups: unknown): groups is PuzzleGroup[] {
  return (
    Array.isArray(groups) &&
    groups.length === 4 &&
    groups.every(
      (g) =>
        g &&
        typeof g.name === "string" &&
        [1, 2, 3, 4].includes(g.difficulty) &&
        Array.isArray(g.words) &&
        g.words.length === 4
    )
  );
}

/**
 * Fetch today's published puzzle (computed in WIB, server-side). The client
 * never queries puzzles directly, so future puzzles can't be scraped.
 *
 * Falls back to the bundled sample puzzle when Supabase isn't configured or
 * today's puzzle hasn't been published yet — so the game always renders.
 */
export async function getTodayPuzzle(): Promise<Puzzle> {
  const today = todayWIB();
  // Fallback is always dated *today* so the date, daily-lock and share text are
  // never misleading when Supabase is unconfigured/unreachable.
  const fallback = (): Puzzle => ({ ...SAMPLE_PUZZLE, puzzle_date: today });

  const supabase = getServerSupabase();
  if (!supabase) return fallback();

  const { data, error } = await supabase
    .from("puzzles")
    .select("puzzle_date, groups")
    .eq("puzzle_date", today)
    .eq("is_published", true)
    .maybeSingle<PuzzleRow>();

  if (error) {
    console.error("[getTodayPuzzle] Supabase error:", error.message);
    return fallback();
  }
  if (!data || !isValidGroups(data.groups)) {
    return fallback();
  }

  return { puzzle_date: data.puzzle_date, groups: data.groups };
}
