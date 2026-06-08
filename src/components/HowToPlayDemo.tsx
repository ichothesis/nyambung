"use client";

import { useEffect, useState } from "react";
import { DIFFICULTY_META } from "@/lib/constants";
import type { Difficulty } from "@/lib/types";

// A tiny example: four fruits hidden among household objects.
const GROUP = {
  difficulty: 1 as Difficulty,
  name: "Buah-buahan",
  words: ["MANGGA", "PISANG", "APEL", "JERUK"],
};
const DISTRACTORS = ["MEJA", "SAPU", "BUKU", "GELAS"];
const TILES = ["MANGGA", "MEJA", "APEL", "SAPU", "PISANG", "BUKU", "JERUK", "GELAS"];
// Order the four correct tiles light up in.
const SELECT_ORDER = ["MANGGA", "APEL", "PISANG", "JERUK"];

// step: 0 idle · 1–4 selecting · 5 submitting · 6 solved · 7 hold → loop
const DURATIONS = [750, 620, 620, 620, 720, 560, 2200, 750];

function DemoTile({
  word,
  selected,
  popping,
}: {
  word: string;
  selected: boolean;
  popping: boolean;
}) {
  return (
    <div
      className={[
        "flex aspect-square items-center justify-center rounded-lg px-0.5 text-center",
        "text-[9px] font-bold uppercase leading-none tracking-tight sm:text-[10px]",
        "transition-all duration-200",
        selected
          ? "scale-[1.06] bg-[var(--fg)] text-[var(--bg)] shadow-tile"
          : "bg-[var(--tile)] text-[var(--tile-fg)]",
        popping ? "animate-pop" : "",
      ].join(" ")}
    >
      {word}
    </div>
  );
}

function DemoSolved() {
  const meta = DIFFICULTY_META[GROUP.difficulty];
  return (
    <div
      className={`animate-fade-in rounded-lg ${meta.bg} ${meta.fg} px-2 py-1.5 text-center shadow-tile`}
    >
      <div className="text-[9px] font-extrabold uppercase tracking-[0.1em]">
        {GROUP.name}
      </div>
      <div className="mt-0.5 text-[11px] font-bold uppercase tracking-tight">
        {GROUP.words.join(", ")}
      </div>
    </div>
  );
}

export default function HowToPlayDemo() {
  const [step, setStep] = useState(0);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (reduce) {
      setStep(6); // static "solved" frame, no looping
      return;
    }
    const t = setTimeout(
      () => setStep((s) => (s + 1) % DURATIONS.length),
      DURATIONS[step]
    );
    return () => clearTimeout(t);
  }, [step, reduce]);

  const selected =
    step >= 1 && step <= 5 ? SELECT_ORDER.slice(0, Math.min(step, 4)) : [];
  const popping = step === 5;
  const solved = step >= 6;

  const caption = solved
    ? "Benar! Kelompok ditemukan 🎉"
    : step === 5
      ? "Tekan Kirim untuk memeriksa"
      : "Pilih empat kata yang berhubungan";

  return (
    <div className="select-none">
      <div className="rounded-xl bg-[var(--bg-soft)] p-2.5">
        {solved ? (
          <div className="flex flex-col gap-1.5">
            <DemoSolved />
            <div className="grid grid-cols-4 gap-1.5">
              {DISTRACTORS.map((w) => (
                <DemoTile key={w} word={w} selected={false} popping={false} />
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-1.5">
            {TILES.map((w) => (
              <DemoTile
                key={w}
                word={w}
                selected={selected.includes(w)}
                popping={popping && GROUP.words.includes(w)}
              />
            ))}
          </div>
        )}
      </div>
      <p className="mt-2 text-center text-xs font-semibold text-[var(--muted)]">
        {caption}
      </p>
    </div>
  );
}
