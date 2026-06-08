/**
 * WIB (Asia/Jakarta, UTC+7, no DST) date helpers.
 * Pure functions — safe to import from both server and client code.
 */

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Today's calendar date in WIB as "YYYY-MM-DD". */
export function todayWIB(now: Date = new Date()): string {
  const wib = new Date(now.getTime() + WIB_OFFSET_MS);
  return wib.toISOString().slice(0, 10);
}

/** The calendar date one day before the given "YYYY-MM-DD". */
export function previousDate(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Milliseconds until the next WIB midnight (for daily-reset timers). */
export function msUntilNextWibMidnight(now: Date = new Date()): number {
  const wibNow = now.getTime() + WIB_OFFSET_MS;
  // Strictly-future midnight: at exactly midnight, wait the full next day.
  const nextMidnight = (Math.floor(wibNow / DAY_MS) + 1) * DAY_MS;
  return nextMidnight - wibNow;
}
