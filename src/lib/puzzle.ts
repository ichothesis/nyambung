import type { Difficulty, Guess, Puzzle, PuzzleGroup } from "./types";

/** Hardcoded sample puzzle used until Supabase is wired up (Phase 5). */
export const SAMPLE_PUZZLE: Puzzle = {
  puzzle_date: "2026-06-09",
  groups: [
    {
      difficulty: 1,
      name: "Hari dalam seminggu",
      words: ["SENIN", "SELASA", "RABU", "KAMIS"],
    },
    {
      difficulty: 2,
      name: "Alat musik tradisional",
      words: ["ANGKLUNG", "GAMELAN", "KENDANG", "SASANDO"],
    },
    {
      difficulty: 3,
      name: "Klub sepak bola Indonesia",
      words: ["PERSIB", "PERSIJA", "AREMA", "PSIS"],
    },
    {
      difficulty: 4,
      name: "NASI ___",
      words: ["GORENG", "UDUK", "KUNING", "PADANG"],
    },
  ],
};

/** Fisher–Yates shuffle returning a new array. */
export function shuffle<T>(input: readonly T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** All 16 words of a puzzle in group order (deterministic). */
export function puzzleWords(puzzle: Puzzle): string[] {
  return puzzle.groups.flatMap((g) => g.words);
}

/** Map each word to the difficulty of the group it belongs to. */
export function wordDifficultyMap(puzzle: Puzzle): Map<string, Difficulty> {
  const map = new Map<string, Difficulty>();
  for (const group of puzzle.groups) {
    for (const word of group.words) map.set(word, group.difficulty);
  }
  return map;
}

/** True when two word collections contain exactly the same set of words. */
export function sameSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((w) => set.has(w));
}

/** How many of `selection` belong to `group` (0–4). */
export function overlapCount(
  group: PuzzleGroup,
  selection: readonly string[]
): number {
  const set = new Set(group.words);
  return selection.reduce((n, w) => (set.has(w) ? n + 1 : n), 0);
}

/** The group that exactly matches the selection, or null. */
export function matchingGroup(
  puzzle: Puzzle,
  selection: readonly string[]
): PuzzleGroup | null {
  return puzzle.groups.find((g) => sameSet(g.words, selection)) ?? null;
}

/** True when the selection is one word away from a correct group. */
export function isOneAway(
  puzzle: Puzzle,
  selection: readonly string[]
): boolean {
  return puzzle.groups.some((g) => overlapCount(g, selection) === 3);
}

/** The group with the given difficulty (each difficulty appears once). */
export function groupByDifficulty(
  puzzle: Puzzle,
  difficulty: number
): PuzzleGroup | undefined {
  return puzzle.groups.find((g) => g.difficulty === difficulty);
}

/** Groups not yet solved, in difficulty order (for reveal on loss). */
export function remainingGroups(
  puzzle: Puzzle,
  solved: readonly PuzzleGroup[]
): PuzzleGroup[] {
  const solvedDiffs = new Set(solved.map((g) => g.difficulty));
  return puzzle.groups
    .filter((g) => !solvedDiffs.has(g.difficulty))
    .sort((a, b) => a.difficulty - b.difficulty);
}

/** Whether a guess has already been submitted (avoid double-penalty). */
export function alreadyGuessed(
  guesses: readonly Guess[],
  selection: readonly string[]
): boolean {
  return guesses.some((g) => sameSet(g, selection));
}
