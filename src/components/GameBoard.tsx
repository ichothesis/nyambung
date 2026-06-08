"use client";

import { useEffect, useRef, useState } from "react";
import Controls from "@/components/Controls";
import MistakesDots from "@/components/MistakesDots";
import ResultModal from "@/components/ResultModal";
import SolvedRow from "@/components/SolvedRow";
import WordTile from "@/components/WordTile";
import { useBenangMerah } from "@/lib/useBenangMerah";
import { useFlipShuffle } from "@/lib/useFlipShuffle";
import type { Puzzle } from "@/lib/types";

export default function GameBoard({
  puzzle,
  onShowStats,
}: {
  puzzle: Puzzle;
  onShowStats?: () => void;
}) {
  const game = useBenangMerah(puzzle);
  const {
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
  } = game;

  const gameOver = status !== "playing";
  const gridRef = useFlipShuffle(order, shuffleCount);

  // Auto-open the result modal once when the game finishes.
  const [resultOpen, setResultOpen] = useState(false);
  const autoOpened = useRef(false);
  useEffect(() => {
    if (gameOver && !autoOpened.current) {
      autoOpened.current = true;
      // Small delay so the final solve/reveal animation is visible first.
      const t = setTimeout(() => setResultOpen(true), 700);
      return () => clearTimeout(t);
    }
  }, [gameOver]);

  return (
    <section className="flex w-full flex-col gap-4">
      {/* Solved groups */}
      {solved.length > 0 && (
        <div className="flex flex-col gap-2">
          {solved.map((group) => (
            <SolvedRow key={group.difficulty} group={group} />
          ))}
        </div>
      )}

      {/* Remaining tiles — the feedback toast floats over the grid (no reserved space) */}
      {order.length > 0 && (
        <div className="relative">
          <div ref={gridRef} className="relative grid grid-cols-4 gap-2 no-select">
            {order.map((word) => (
              <WordTile
                key={word}
                word={word}
                selected={selected.includes(word)}
                shaking={anim?.kind === "shake" && anim.words.includes(word)}
                popping={anim?.kind === "pop" && anim.words.includes(word)}
                disabled={busy || gameOver || !mounted}
                onClick={() => toggle(word)}
              />
            ))}
          </div>
          <div
            aria-live="polite"
            className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-center"
          >
            {message && (
              <span className="animate-fade-in rounded-lg bg-[var(--fg)] px-3.5 py-1.5 text-sm font-semibold text-[var(--bg)] shadow-lg">
                {message}
              </span>
            )}
          </div>
        </div>
      )}

      {!gameOver && (
        <>
          <MistakesDots left={mistakesLeft} />
          <Controls
            onShuffle={shuffleBoard}
            onClear={clearSelection}
            onSubmit={submit}
            canSubmit={selected.length === 4}
            disabled={busy || !mounted}
          />
        </>
      )}

      {gameOver && (
        <div className="animate-fade-in flex flex-col items-center gap-3 py-2 text-center">
          <p className="text-2xl font-extrabold tracking-tight">
            {status === "won" ? "Selamat! 🎉" : "Coba lagi besok."}
          </p>
          <button
            type="button"
            onClick={() => setResultOpen(true)}
            className="rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-brand-ink shadow-tile transition-colors hover:bg-brand-strong"
          >
            Lihat hasil & bagikan
          </button>
        </div>
      )}

      <ResultModal
        open={resultOpen}
        onClose={() => setResultOpen(false)}
        status={status}
        puzzle={puzzle}
        guesses={guesses}
        onShowStats={
          onShowStats
            ? () => {
                setResultOpen(false);
                onShowStats();
              }
            : undefined
        }
      />
    </section>
  );
}
