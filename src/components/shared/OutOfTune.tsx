"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};
import { useReducedMotion, motion } from "motion/react";

/** Six strings; the 4th is slack and wobbles, the "out of tune" string. */
export function OutOfTune() {
  const reduce = useReducedMotion();
  // Start wobbling only after mount so server and first client render are identical.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const wobble = mounted && !reduce;
  const ys = [20, 44, 68, 92, 116, 140];
  return (
    <svg viewBox="0 0 600 160" className="h-auto w-full max-w-xl" aria-hidden>
      {ys.map((y, i) =>
        i === 3 ? (
          <motion.path
            key={i}
            d={`M0 ${y} Q300 ${y + 26} 600 ${y}`}
            fill="none"
            stroke="#C8102E"
            strokeWidth={2.5}
            initial={false}
            animate={!wobble ? undefined : { d: [`M0 ${y} Q300 ${y + 26} 600 ${y}`, `M0 ${y} Q300 ${y - 14} 600 ${y}`, `M0 ${y} Q300 ${y + 26} 600 ${y}`] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        ) : (
          <line key={i} x1={0} x2={600} y1={y} y2={y} stroke="rgb(255 255 255 / 0.28)" strokeWidth={1 + (5 - i) * 0.35} />
        ),
      )}
    </svg>
  );
}
