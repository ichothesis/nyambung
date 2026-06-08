"use client";

import { MAX_MISTAKES } from "./constants";
import { previousDate } from "./date";
import type { GameStatus, Guess } from "./types";

// Re-export WIB date helpers so existing importers of "@/lib/storage" keep working.
export { todayWIB, previousDate, msUntilNextWibMidnight } from "./date";

const STATS_KEY = "bm-stats-v1";
const PROGRESS_PREFIX = "bm-progress-v1:";

/* ------------------------------------------------------------------ *
 * Stats
 * ------------------------------------------------------------------ */

export interface Stats {
  played: number;
  wins: number;
  currentStreak: number;
  maxStreak: number;
  /** Wins bucketed by mistakes made (index 0–4). */
  mistakeDist: number[];
  lastCompletedDate: string | null;
  lastResult: "won" | "lost" | null;
}

export function defaultStats(): Stats {
  return {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    mistakeDist: [0, 0, 0, 0, 0],
    lastCompletedDate: null,
    lastResult: null,
  };
}

export function loadStats(): Stats {
  if (typeof window === "undefined") return defaultStats();
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) return defaultStats();
    const parsed = JSON.parse(raw) as Partial<Stats>;
    const base = defaultStats();
    return {
      ...base,
      ...parsed,
      mistakeDist:
        Array.isArray(parsed.mistakeDist) && parsed.mistakeDist.length === 5
          ? parsed.mistakeDist
          : base.mistakeDist,
    };
  } catch {
    return defaultStats();
  }
}

function saveStats(stats: Stats) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore quota / private-mode errors
  }
}

/**
 * Record a finished game. Idempotent per date: calling it twice for the same
 * `date` (e.g. after a refresh that restores a finished board) is a no-op.
 */
export function recordResult(
  date: string,
  won: boolean,
  mistakes: number
): Stats {
  const stats = loadStats();
  if (stats.lastCompletedDate === date) return stats;

  const currentStreak = won
    ? stats.lastCompletedDate === previousDate(date)
      ? stats.currentStreak + 1
      : 1
    : 0;

  const mistakeDist = [...stats.mistakeDist];
  if (won) {
    const idx = Math.min(MAX_MISTAKES, Math.max(0, mistakes));
    mistakeDist[idx] += 1;
  }

  const next: Stats = {
    played: stats.played + 1,
    wins: stats.wins + (won ? 1 : 0),
    currentStreak,
    maxStreak: Math.max(stats.maxStreak, currentStreak),
    mistakeDist,
    lastCompletedDate: date,
    lastResult: won ? "won" : "lost",
  };
  saveStats(next);
  return next;
}

export function winPercent(stats: Stats): number {
  return stats.played === 0 ? 0 : Math.round((stats.wins / stats.played) * 100);
}

/* ------------------------------------------------------------------ *
 * Per-day progress (the daily lock + refresh persistence)
 * ------------------------------------------------------------------ */

export interface DailyProgress {
  date: string;
  status: GameStatus;
  order: string[];
  /** Solved groups by difficulty, in the order they were solved/revealed. */
  solvedDifficulties: number[];
  selected: string[];
  mistakesLeft: number;
  guesses: Guess[];
}

export function loadProgress(date: string): DailyProgress | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROGRESS_PREFIX + date);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DailyProgress;
    return parsed.date === date ? parsed : null;
  } catch {
    return null;
  }
}

export function saveProgress(progress: DailyProgress) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      PROGRESS_PREFIX + progress.date,
      JSON.stringify(progress)
    );
  } catch {
    // ignore
  }
}
