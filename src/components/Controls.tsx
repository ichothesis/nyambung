"use client";

interface ControlsProps {
  onShuffle: () => void;
  onClear: () => void;
  onSubmit: () => void;
  canSubmit: boolean;
  disabled?: boolean;
}

const pill =
  "rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--tile)] disabled:opacity-40 disabled:cursor-default";

export default function Controls({
  onShuffle,
  onClear,
  onSubmit,
  canSubmit,
  disabled,
}: ControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <button
        type="button"
        onClick={onShuffle}
        disabled={disabled}
        className={`${pill} hover:bg-[var(--tile)]`}
      >
        Acak
      </button>
      <button
        type="button"
        onClick={onClear}
        disabled={disabled}
        className={`${pill} hover:bg-[var(--tile)]`}
      >
        Hapus Pilihan
      </button>
      <button
        type="button"
        onClick={onSubmit}
        disabled={disabled || !canSubmit}
        className={[
          "rounded-full px-7 py-2.5 text-sm font-bold transition-all",
          "disabled:cursor-default",
          canSubmit && !disabled
            ? "bg-brand text-brand-ink shadow-tile hover:bg-brand-strong"
            : "border border-[var(--border)] text-[var(--muted)] opacity-60",
        ].join(" ")}
      >
        Kirim
      </button>
    </div>
  );
}
