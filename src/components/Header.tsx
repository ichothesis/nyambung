"use client";

import ThemeToggle from "@/components/ThemeToggle";

type HeaderProps = {
  onStats?: () => void;
};

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--fg)] transition-colors hover:bg-[var(--tile)]"
    >
      {children}
    </button>
  );
}

export default function Header({ onStats }: HeaderProps) {
  return (
    <header className="border-b border-[var(--border)]">
      <div className="relative mx-auto flex h-14 w-full max-w-2xl items-center justify-end px-4">
        {/* Wordmark — absolutely centered across the full header width */}
        <div className="pointer-events-none absolute inset-x-0 flex select-none items-center justify-center gap-2">
          <span aria-hidden="true" className="grid grid-cols-2 gap-[2px]">
            <span className="h-2 w-2 rounded-[2px] bg-mudah" />
            <span className="h-2 w-2 rounded-[2px] bg-sedang" />
            <span className="h-2 w-2 rounded-[2px] bg-sulit" />
            <span className="h-2 w-2 rounded-[2px] bg-rumit" />
          </span>
          <h1 className="text-xl font-bold tracking-tight">Katautan</h1>
        </div>

        <div className="flex items-center gap-2">
          <IconButton label="Statistik" onClick={onStats}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </IconButton>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
