"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/Modal";
import { DIFFICULTY_META, MAX_MISTAKES } from "@/lib/constants";
import { loadStats, winPercent, type Stats } from "@/lib/storage";

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-2xl font-bold tabular-nums">{value}</span>
      <span className="text-center text-[11px] leading-tight text-[var(--muted)]">
        {label}
      </span>
    </div>
  );
}

export default function StatsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [stats, setStats] = useState<Stats | null>(null);

  // Reload fresh stats each time the modal opens.
  useEffect(() => {
    if (open) setStats(loadStats());
  }, [open]);

  const maxBucket = stats
    ? Math.max(1, ...stats.mistakeDist)
    : 1;

  return (
    <Modal open={open} onClose={onClose} title="Statistik">
      {!stats ? null : stats.played === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--muted)]">
          Belum ada permainan. Selesaikan teka-teki hari ini untuk mulai
          mengumpulkan statistik!
        </p>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-2 py-2">
            <Stat value={stats.played} label="Dimainkan" />
            <Stat value={`${winPercent(stats)}%`} label="Kemenangan" />
            <Stat value={stats.currentStreak} label="Rentetan saat ini" />
            <Stat value={stats.maxStreak} label="Rentetan terbaik" />
          </div>

          <h3 className="mb-2 mt-5 text-sm font-bold">
            Distribusi kesalahan saat menang
          </h3>
          <div className="flex flex-col gap-1.5">
            {stats.mistakeDist.map((count, mistakes) => {
              // Color each bar by the difficulty palette for a little flair.
              const meta = DIFFICULTY_META[((mistakes % 4) + 1) as 1 | 2 | 3 | 4];
              const width = `${Math.round((count / maxBucket) * 100)}%`;
              return (
                <div key={mistakes} className="flex items-center gap-2">
                  <span className="w-4 text-right text-xs tabular-nums text-[var(--muted)]">
                    {mistakes}
                  </span>
                  <div className="flex-1">
                    <div
                      className={`flex h-6 min-w-[1.75rem] items-center justify-end rounded ${
                        count > 0 ? meta.bg : "bg-[var(--tile)]"
                      } ${count > 0 ? meta.fg : "text-[var(--muted)]"} px-2 text-xs font-bold transition-all`}
                      style={{ width: count > 0 ? width : "1.75rem" }}
                    >
                      {count}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-center text-[11px] text-[var(--muted)]">
            Angka 0–{MAX_MISTAKES} = jumlah kesalahan sebelum menang.
          </p>
        </>
      )}
    </Modal>
  );
}
