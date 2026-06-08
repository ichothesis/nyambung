"use client";

/**
 * Fire-and-forget anonymous play logger. Failures are swallowed — analytics
 * must never affect gameplay. `keepalive` lets it complete even if the user
 * navigates away right after finishing.
 */
export function logPlay(
  puzzleDate: string,
  won: boolean,
  mistakes: number
): void {
  try {
    void fetch("/api/plays", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ puzzle_date: puzzleDate, won, mistakes }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore
  }
}
