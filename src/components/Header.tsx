"use client";

import ThemeToggle from "@/components/ThemeToggle";

type HeaderProps = {
  onHowToPlay?: () => void;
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

export default function Header({ onHowToPlay, onStats }: HeaderProps) {
  return (
    <header className="border-b border-[var(--border)]">
      <div className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <IconButton label="Cara bermain" onClick={onHowToPlay}>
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
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </IconButton>
        </div>

        <div className="flex select-none items-center gap-2">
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
