"use client";

import { DIFFICULTY_META } from "@/lib/constants";
import { useSettings } from "@/lib/settings";
import type { Difficulty } from "@/lib/types";

/** Visual preview of the spoiler-free share grid: one row per guess. */
export default function ShareGrid({ rows }: { rows: Difficulty[][] }) {
  const { colorblind } = useSettings();
  if (rows.length === 0) return null;
  return (
    <div className="flex flex-col items-center gap-1.5">
      {rows.map((row, i) => (
        <div key={i} className="flex gap-1.5">
          {row.map((d, j) => {
            const meta = DIFFICULTY_META[d];
            return (
              <span
                key={j}
                aria-hidden="true"
                className={`flex h-6 w-6 items-center justify-center rounded-[5px] text-[11px] font-bold ${meta.bg} ${meta.fg}`}
              >
                {colorblind ? meta.symbol : ""}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
