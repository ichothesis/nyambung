/**
 * Placeholder for a future banner ad. v1 ships NO ads — this just reserves the
 * slot so dropping one in later is trivial. Renders nothing in production-like
 * builds; shows a labelled outline only in development.
 */
export default function AdSlot() {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <div
      aria-hidden="true"
      className="mx-auto mt-4 flex h-14 w-full max-w-xl items-center justify-center rounded-md border border-dashed border-[var(--border)] text-xs text-[var(--muted)]"
    >
      AdSlot (placeholder)
    </div>
  );
}
