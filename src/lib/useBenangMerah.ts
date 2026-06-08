"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_MISTAKES } from "./constants";
import {
  alreadyGuessed,
  groupByDifficulty,
  isOneAway,
  matchingGroup,
  puzzleWords,
  remainingGroups,
  shuffle,
} from "./puzzle";
import { loadProgress, recordResult, saveProgress } from "./storage";
import { logPlay } from "./analytics";
import type { GameStatus, Guess, Puzzle, PuzzleGroup } from "./types";

const GATHER_MS = 430; // correct tiles slide up into the top row
const LIFT_MS = 240; // brief "lock in" pulse before collapsing into the bar
const SHAKE_MS = 480; // wrong-guess shake
const MSG_MS = 2200; // toast lifetime

export type AnimKind = "pop" | "shake";
export interface Anim {
  kind: AnimKind;
  words: string[];
}

export interface BenangMerahState {
  /** Words still on the board, in display order. */
  order: string[];
  /** Solved groups in the order they were found (or revealed). */
  solved: PuzzleGroup[];
  /** Currently selected words (selection order). */
  selected: string[];
  mistakesLeft: number;
  status: GameStatus;
  guesses: Guess[];
  message: string;
  anim: Anim | null;
  /** Input is locked while an animation plays. */
  busy: boolean;
  mounted: boolean;
  /** Bumps whenever the grid should FLIP-animate a reorder (shuffle or solve). */
  shuffleCount: number;
  // actions
  toggle: (word: string) => void;
  shuffleBoard: () => void;
  clearSelection: () => void;
  submit: () => void;
}

export function useBenangMerah(puzzle: Puzzle): BenangMerahState {
  // Start deterministic (group order) so SSR and first client render match,
  // then shuffle on mount to satisfy "randomly shuffled on load".
  const [order, setOrder] = useState<string[]>(() => puzzleWords(puzzle));
  const [solved, setSolved] = useState<PuzzleGroup[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [mistakesLeft, setMistakesLeft] = useState(MAX_MISTAKES);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [message, setMessage] = useState("");
  const [anim, setAnim] = useState<Anim | null>(null);
  const [busy, setBusy] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [shuffleCount, setShuffleCount] = useState(0);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const after = useCallback((ms: number, fn: () => void) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
  }, []);

  // Hydrate from localStorage on mount (client-only, avoids SSR mismatch).
  // Restore a saved board (including a finished one → the daily lock), or
  // start fresh with a shuffled board.
  useEffect(() => {
    const saved = loadProgress(puzzle.puzzle_date);
    if (saved) {
      setOrder(saved.order);
      setSolved(
        saved.solvedDifficulties
          .map((d) => groupByDifficulty(puzzle, d))
          .filter((g): g is PuzzleGroup => Boolean(g))
      );
      setSelected(saved.selected);
      setMistakesLeft(saved.mistakesLeft);
      setStatus(saved.status);
      setGuesses(saved.guesses);
    } else {
      setOrder((prev) => shuffle(prev));
    }
    setMounted(true);
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      timers.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle.puzzle_date]);

  // Persist progress on every meaningful change (after hydration).
  useEffect(() => {
    if (!mounted) return;
    saveProgress({
      date: puzzle.puzzle_date,
      status,
      order,
      solvedDifficulties: solved.map((g) => g.difficulty),
      selected,
      mistakesLeft,
      guesses,
    });
  }, [
    mounted,
    puzzle.puzzle_date,
    status,
    order,
    solved,
    selected,
    mistakesLeft,
    guesses,
  ]);

  // Record stats once when the game finishes. recordResult is idempotent per
  // date, so restoring an already-finished board won't double-count.
  const recordedRef = useRef(false);
  useEffect(() => {
    if (!mounted || status === "playing" || recordedRef.current) return;
    recordedRef.current = true;
    const mistakesUsed =
      status === "won" ? MAX_MISTAKES - mistakesLeft : MAX_MISTAKES;
    recordResult(puzzle.puzzle_date, status === "won", mistakesUsed);
  }, [mounted, status, mistakesLeft, puzzle.puzzle_date]);

  const flash = useCallback(
    (msg: string) => {
      setMessage(msg);
      after(MSG_MS, () => setMessage((m) => (m === msg ? "" : m)));
    },
    [after]
  );

  const toggle = useCallback(
    (word: string) => {
      if (busy || status !== "playing") return;
      setSelected((prev) => {
        if (prev.includes(word)) return prev.filter((w) => w !== word);
        if (prev.length >= 4) return prev;
        return [...prev, word];
      });
    },
    [busy, status]
  );

  const shuffleBoard = useCallback(() => {
    if (busy || status !== "playing") return;
    setOrder((prev) => {
      // Guarantee a visibly different order (avoid a no-op shuffle).
      if (prev.length < 2) return prev;
      let next = shuffle(prev);
      if (next.every((w, i) => w === prev[i])) next = shuffle(prev);
      return next;
    });
    setShuffleCount((c) => c + 1);
  }, [busy, status]);

  const clearSelection = useCallback(() => {
    if (busy) return;
    setSelected([]);
  }, [busy]);

  const submit = useCallback(() => {
    if (busy || status !== "playing" || selected.length !== 4) return;

    const guess = [...selected];

    if (alreadyGuessed(guesses, guess)) {
      flash("Sudah pernah dicoba!");
      return;
    }

    const match = matchingGroup(puzzle, guess);
    setGuesses((prev) => [...prev, guess]);
    setBusy(true);

    if (match) {
      const willWin = solved.length + 1 >= puzzle.groups.length;
      // Phase 1 — gather the four correct tiles to the top row (FLIP-animated).
      setOrder((prev) => [
        ...guess,
        ...prev.filter((w) => !guess.includes(w)),
      ]);
      setShuffleCount((c) => c + 1);
      after(GATHER_MS, () => {
        // Phase 2 — a brief "lock in" pulse on the gathered row.
        setAnim({ kind: "pop", words: guess });
        after(LIFT_MS, () => {
          // Phase 3 — collapse into the colored bar; the rest slide up to fill.
          setSolved((prev) => [...prev, match]);
          setOrder((prev) => prev.filter((w) => !guess.includes(w)));
          setShuffleCount((c) => c + 1);
          setSelected([]);
          setAnim(null);
          setBusy(false);
          if (willWin) {
            setStatus("won");
            flash("Selamat! Kamu menemukan semua tautan.");
            logPlay(puzzle.puzzle_date, true, MAX_MISTAKES - mistakesLeft);
          }
        });
      });
    } else {
      setAnim({ kind: "shake", words: guess });
      const oneAway = isOneAway(puzzle, guess);
      const willLose = mistakesLeft - 1 <= 0;
      after(SHAKE_MS, () => {
        setAnim(null);
        setSelected([]);
        setMistakesLeft((m) => Math.max(0, m - 1));
        setBusy(false);
        if (willLose) {
          setStatus("lost");
          setSolved((prev) => [...prev, ...remainingGroups(puzzle, prev)]);
          setOrder([]);
          flash("Yah, kesempatan habis. Coba lagi besok!");
          logPlay(puzzle.puzzle_date, false, MAX_MISTAKES);
        } else {
          flash(oneAway ? "Tinggal satu lagi!" : "Belum tepat.");
        }
      });
    }
  }, [busy, status, selected, guesses, puzzle, solved.length, mistakesLeft, after, flash]);

  return {
    order,
    solved,
    selected,
    mistakesLeft,
    status,
    guesses,
    message,
    anim,
    busy,
    mounted,
    shuffleCount,
    toggle,
    shuffleBoard,
    clearSelection,
    submit,
  };
}
