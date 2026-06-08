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
        <Header
          onHowToPlay={() => setShowHowTo(true)}
          onStats={() => setShowStats(true)}
        />

        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-5">
          <p className="mb-3 text-center text-[15px] text-[var(--muted)]">
            Buat empat kelompok yang masing-masing berisi empat kata.
          </p>
          <GameBoard puzzle={puzzle} onShowStats={() => setShowStats(true)} />
        </main>

        <AdSlot />

        <footer className="border-t border-[var(--border)] py-3">
          <p className="text-center text-xs text-[var(--muted)]">
            Benang Merah · teka-teki kata harian
          </p>
        </footer>

        <HowToPlayModal open={showHowTo} onClose={() => setShowHowTo(false)} />
        <StatsModal open={showStats} onClose={() => setShowStats(false)} />
      </div>
    </SettingsProvider>
  );
}
