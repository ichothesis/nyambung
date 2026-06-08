"use client";

import { useEffect, useState } from "react";
import AdSlot from "@/components/AdSlot";
import GameBoard from "@/components/GameBoard";
import Header from "@/components/Header";
import HowToPlayModal from "@/components/HowToPlayModal";
import StatsModal from "@/components/StatsModal";
import { SettingsProvider } from "@/lib/settings";
import type { Puzzle } from "@/lib/types";

const SEEN_HOWTO_KEY = "bm-seen-howto";

export default function GameClient({ puzzle }: { puzzle: Puzzle }) {
  const [showStats, setShowStats] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);

  // Auto-open How to Play on the very first visit.
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(SEEN_HOWTO_KEY)) {
        setShowHowTo(true);
        window.localStorage.setItem(SEEN_HOWTO_KEY, "1");
      }
    } catch {
      // ignore
    }
  }, []);

  return (
    <SettingsProvider>
      <div className="flex min-h-[100dvh] flex-col">
        <Header onStats={() => setShowStats(true)} />

        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-5">
          <p className="mb-2.5 text-center text-[15px] text-[var(--muted)]">
            Buat empat kelompok yang masing-masing berisi empat kata.
          </p>
          <div className="mb-4 flex justify-center">
            <button
              type="button"
              onClick={() => setShowHowTo(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand px-4 py-1.5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-brand-ink"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              Cara Bermain
            </button>
          </div>
          <GameBoard puzzle={puzzle} onShowStats={() => setShowStats(true)} />
        </main>

        <AdSlot />

        <footer className="border-t border-[var(--border)] py-3">
          <p className="text-center text-xs text-[var(--muted)]">
            Katautan · teka-teki kata harian
          </p>
          <p className="mt-0.5 text-center text-xs text-[var(--muted)]">
            © {new Date().getFullYear()} Masbagik Softworks
          </p>
        </footer>

        <HowToPlayModal open={showHowTo} onClose={() => setShowHowTo(false)} />
        <StatsModal open={showStats} onClose={() => setShowStats(false)} />
      </div>
    </SettingsProvider>
  );
}
