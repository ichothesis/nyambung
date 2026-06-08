"use client";

import { DIFFICULTY_META } from "@/lib/constants";
import { useSettings } from "@/lib/settings";
import type { PuzzleGroup } from "@/lib/types";

export default function SolvedRow({ group }: { group: PuzzleGroup }) {
  const meta = DIFFICULTY_META[group.difficulty];
  const { colorblind } = useSettings();
  return (
    <div
      className={`animate-fade-in rounded-lg ${meta.bg} ${meta.fg} px-3 py-2.5 text-center`}
    >
      <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] sm:text-xs">
        {colorblind && (
          <span aria-hidden="true" className="text-sm leading-none">
            {meta.symbol}
          </span>
        )}
        <span>{group.name}</span>
        {colorblind && (
          <span className="opacity-70">· {meta.label}</span>
        )}
      </div>
      <div className="mt-0.5 text-sm font-bold uppercase tracking-tight sm:text-base">
        {group.words.join(", ")}
      </div>
    </div>
  );
}
