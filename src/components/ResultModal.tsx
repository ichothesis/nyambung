"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import NextPuzzleCountdown from "@/components/NextPuzzleCountdown";
import ShareGrid from "@/components/ShareGrid";
import { guessDifficultyRows, buildShareText, shareResult } from "@/lib/share";
import type { GameStatus, Guess, Puzzle } from "@/lib/types";

interface ResultModalProps {
  open: boolean;
  onClose: () => void;
  status: GameStatus;
  puzzle: Puzzle;
  guesses: Guess[];
  onShowStats?: () => void;
}

export default function ResultModal({
  open,
  onClose,
  status,
  puzzle,
  guesses,
  onShowStats,
}: ResultModalProps) {
  const [feedback, setFeedback] = useState("");
  const won = status === "won";
  const rows = guessDifficultyRows(puzzle, guesses);

  async function onShare() {
    const text = buildShareText(puzzle, guesses);
    const outcome = await shareResult(text);
    if (outcome === "copied") setFeedback("Disalin ke papan klip!");
    else if (outcome === "shared") setFeedback("Dibagikan!");
    else if (outcome === "failed") setFeedback("Gagal membagikan.");
    else setFeedback("");
    if (outcome === "copied" || outcome === "shared") {
      setTimeout(() => setFeedback(""), 2200);
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <div className="flex flex-col items-center gap-4 pb-1 text-center">
        <div>
          <p className="text-3xl font-extrabold tracking-tight">
            {won ? "Selamat! 🎉" : "Yah, belum berhasil"}
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {won
              ? "Kamu menemukan semua tautan hari ini."
              : "Semua jawaban sudah terungkap. Coba lagi besok!"}
          </p>
        </div>

        <ShareGrid rows={rows} />

        <button
          type="button"
          onClick={onShare}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-base font-bold text-brand-ink shadow-tile transition-colors hover:bg-brand-strong"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          Bagikan
        </button>

        <div className="h-4 text-sm font-semibold text-[var(--muted)]" aria-live="polite">
          {feedback}
        </div>

        <div className="w-full border-t border-[var(--border)] pt-4">
          <NextPuzzleCountdown />
        </div>

        {onShowStats && (
          <button
            type="button"
            onClick={onShowStats}
            className="text-sm font-semibold text-[var(--muted)] underline-offset-2 hover:underline"
          >
            Lihat statistik
          </button>
        )}
      </div>
    </Modal>
  );
}
