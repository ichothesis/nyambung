"use client";

import { useLayoutEffect, useRef } from "react";

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Slide `el` from its previous spot (dx,dy away) to its new one. */
function flip(el: HTMLElement, dx: number, dy: number) {
  el.style.transition = "none";
  el.style.transform = `translate(${dx}px, ${dy}px)`;
  // Force a reflow so the starting transform is committed before transitioning.
  void el.offsetWidth;
  requestAnimationFrame(() => {
    el.style.transition = "transform 360ms cubic-bezier(0.2, 0, 0, 1)";
    el.style.transform = "translate(0, 0)";
    const done = () => {
      // Restore class-based styling (e.g. the selected-tile scale).
      el.style.transition = "";
      el.style.transform = "";
      el.removeEventListener("transitionend", done);
    };
    el.addEventListener("transitionend", done);
  });
}

/**
 * FLIP-animates the grid tiles (elements tagged `data-word`) when they are
 * reordered. Animation only fires when `animateKey` changes (i.e. the user
 * pressed "Acak"), not on the initial shuffle, selection, or solving — those
 * just re-measure silently. Uses offsetLeft/Top so transforms (selected scale)
 * don't contaminate the measurements.
 */
export function useFlipShuffle(orderKey: unknown, animateKey: number) {
  const ref = useRef<HTMLDivElement | null>(null);
  const positions = useRef<Map<string, { x: number; y: number }>>(new Map());
  const lastAnimateKey = useRef(animateKey);

  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;

    const els = Array.from(
      container.querySelectorAll<HTMLElement>("[data-word]")
    );
    const newPos = new Map<string, { x: number; y: number }>();
    for (const el of els) {
      newPos.set(el.dataset.word as string, {
        x: el.offsetLeft,
        y: el.offsetTop,
      });
    }

    const shouldAnimate = animateKey !== lastAnimateKey.current;
    if (shouldAnimate && !prefersReducedMotion()) {
      for (const el of els) {
        const word = el.dataset.word as string;
        const old = positions.current.get(word);
        const next = newPos.get(word);
        if (!old || !next) continue;
        const dx = old.x - next.x;
        const dy = old.y - next.y;
        if (dx || dy) flip(el, dx, dy);
      }
    }

    positions.current = newPos;
    lastAnimateKey.current = animateKey;
  }, [orderKey, animateKey]);

  return ref;
}
