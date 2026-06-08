export type Difficulty = 1 | 2 | 3 | 4;

export interface PuzzleGroup {
  difficulty: Difficulty;
  name: string;
  /** Exactly 4 words. */
  words: string[];
}

export interface Puzzle {
  /** ISO calendar date in WIB, e.g. "2026-06-09". */
  puzzle_date: string;
  /** Exactly 4 groups. */
  groups: PuzzleGroup[];
}

export type GameStatus = "playing" | "won" | "lost";

/** A single submitted guess: the 4 words the player sent. */
export type Guess = string[];
