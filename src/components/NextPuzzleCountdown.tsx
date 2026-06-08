"use client";

import { useEffect, useState } from "react";
import { msUntilNextWibMidnight } from "@/lib/date";

function format(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export default function NextPuzzleCountdown() {
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setMs(msUntilNextWibMidnight());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="text-center">
      <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
        Teka-teki berikutnya
      </p>
      <p className="text-2xl font-bold tabular-nums">
        {ms === null ? "--:--:--" : format(ms)}
      </p>
    </div>
  );
}
