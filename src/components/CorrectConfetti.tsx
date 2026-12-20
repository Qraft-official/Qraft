"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const COLORS = ["#ccff00", "#a855f7", "#22d3ee", "#fbbf24", "#f8fafc"];
const PIECES = Array.from({ length: 16 }, (_, i) => ({
  x: ((i * 137) % 320) - 160,
  drift: ((i * 89) % 120) - 60,
  delay: (i % 5) * 0.04,
  rotate: ((i * 53) % 360) - 180,
  color: COLORS[i % COLORS.length],
  wide: i % 3 === 0,
}));
const BURST_MS = 1300;

/** One-shot confetti on the `qraft:correct` event (already cooldown-gated by correct-feedback). */
export function CorrectConfetti() {
  const [bursts, setBursts] = useState<number[]>([]);
  const nextId = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const onCorrect = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const id = nextId.current++;
      setBursts((prev) => [...prev.slice(-2), id]);
      timers.current.push(
        window.setTimeout(() => {
          setBursts((prev) => prev.filter((b) => b !== id));
        }, BURST_MS),
      );
    };
    window.addEventListener("qraft:correct", onCorrect);
    return () => {
      window.removeEventListener("qraft:correct", onCorrect);
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
  }, []);

  if (!bursts.length) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-24 z-[60] flex justify-center" aria-hidden>
      {bursts.map((burst) => (
        <div key={burst} className="absolute">
          {PIECES.map((p, i) => (
            <motion.span
              key={i}
              initial={{ x: p.x * 0.2, y: 0, opacity: 1, rotate: 0, scale: 1 }}
              animate={{ x: p.x + p.drift, y: 340, opacity: 0, rotate: p.rotate, scale: 0.7 }}
              transition={{ duration: 1.1, delay: p.delay, ease: [0.15, 0.6, 0.4, 1] }}
              className="absolute block rounded-[2px]"
              style={{
                width: p.wide ? 10 : 6,
                height: p.wide ? 6 : 10,
                backgroundColor: p.color,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}