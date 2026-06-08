"use client";

import { MAX_MISTAKES } from "@/lib/constants";

export default function MistakesDots({
  left,
  total = MAX_MISTAKES,
}: {
  left: number;
  total?: number;
}) {
  return (
    <div
      className="flex items-center justify-center gap-2"
      aria-label={`Sisa kesempatan: ${left} dari ${total}`}
    >
      <span className="text-sm text-[var(--muted)]">Sisa kesempatan:</span>
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={[
              "h-3.5 w-3.5 rounded-full transition-all duration-300",
              i < left
                ? "bg-[var(--fg)]"
                : "scale-90 bg-transparent ring-1 ring-inset ring-[var(--border)]",
            ].join(" ")}
          />
        ))}
      </div>
    </div>
  );
}
