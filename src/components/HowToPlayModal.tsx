"use client";

import Modal from "@/components/Modal";
import HowToPlayDemo from "@/components/HowToPlayDemo";
import { DIFFICULTY_META } from "@/lib/constants";
import { useSettings } from "@/lib/settings";
import type { Difficulty } from "@/lib/types";

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span className="text-sm font-semibold">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={[
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full",
          "ring-1 ring-inset transition-colors",
          checked
            ? "bg-brand ring-transparent"
            : "bg-[var(--tile-hover)] ring-[var(--border)]",
        ].join(" ")}
      >
        <span
          className={[
            "inline-block h-5 w-5 transform rounded-full bg-white shadow-sm",
            "ring-1 ring-black/10 transition-transform",
            checked ? "translate-x-[1.375rem]" : "translate-x-0.5",
          ].join(" ")}
        />
      </button>
    </label>
  );
}

export default function HowToPlayModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { colorblind, setColorblind } = useSettings();

  return (
    <Modal open={open} onClose={onClose} title="Cara Bermain">
      <div className="flex flex-col gap-4 text-sm leading-relaxed">
        <HowToPlayDemo />

        <p>
          Temukan <strong>tautan</strong> — susunan empat kata yang punya satu
          kesamaan.
        </p>

        <ul className="flex flex-col gap-1.5 text-[var(--muted)]">
          <li>• Pilih empat kata, lalu tekan <strong>Kirim</strong>.</li>
          <li>• Setiap kata hanya masuk ke satu kelompok.</li>
          <li>• Kamu punya empat kesempatan salah.</li>
          <li>• Hati-hati: beberapa kata sengaja dibuat menjebak!</li>
        </ul>

        <div>
          <p className="mb-2 font-semibold">
            Setiap kelompok punya tingkat kesulitan:
          </p>
          <div className="flex flex-col gap-1.5">
            {([1, 2, 3, 4] as Difficulty[]).map((d) => {
              const meta = DIFFICULTY_META[d];
              return (
                <div key={d} className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded ${meta.bg} ${meta.fg} text-xs font-bold`}
                    aria-hidden="true"
                  >
                    {meta.symbol}
                  </span>
                  <span className="font-semibold">{meta.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-[var(--muted)]">
          Teka-teki baru terbit setiap tengah malam (WIB).
        </p>

        <div className="border-t border-[var(--border)] pt-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
            Pengaturan
          </p>
          <Toggle
            checked={colorblind}
            onChange={setColorblind}
            label="Mode ramah buta warna"
          />
          <p className="mt-1.5 text-xs text-[var(--muted)]">
            Menambahkan simbol pada tiap kelompok agar tidak hanya bergantung
            pada warna.
          </p>
        </div>
      </div>
    </Modal>
  );
}
