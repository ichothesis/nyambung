"use client";

import Modal from "@/components/Modal";
import HowToPlayDemo from "@/components/HowToPlayDemo";
import { DIFFICULTY_META } from "@/lib/constants";
import type { Difficulty } from "@/lib/types";

export default function HowToPlayModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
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
      </div>
    </Modal>
  );
}
