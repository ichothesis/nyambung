"use client";

interface WordTileProps {
  word: string;
  selected: boolean;
  shaking?: boolean;
  popping?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export default function WordTile({
  word,
  selected,
  shaking,
  popping,
  disabled,
  onClick,
}: WordTileProps) {
  return (
    <button
      type="button"
      data-word={word}
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={[
        "flex aspect-square items-center justify-center rounded-lg px-1 text-center",
        "text-xs font-bold uppercase leading-none tracking-tight sm:text-sm",
        "transition-[transform,background-color,color] duration-150 active:scale-95",
        "disabled:cursor-default",
        selected
          ? "scale-[1.04] bg-[var(--fg)] text-[var(--bg)]"
          : "bg-[var(--tile)] text-[var(--tile-fg)] hover:bg-[var(--tile-hover)]",
        shaking ? "animate-shake" : "",
        popping ? "animate-pop" : "",
      ].join(" ")}
    >
      <span className="break-words hyphens-auto">{word}</span>
    </button>
  );
}
