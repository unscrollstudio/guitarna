"use client";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";

/** The heartbeat / sound-wave line from the GuitarNA logo, redrawn as a path. Stroke follows the text colour by default. */
export const WAVE_PATH =
  "M0 40 H210 L222 40 L230 22 L240 62 L252 6 L266 74 L278 26 L288 48 L296 40 H330 L338 34 L346 46 L354 40 H600";

export function Waveform({
  className,
  stroke = "currentColor",
  strokeWidth = 2,
  animate = true,
}: {
  className?: string;
  stroke?: string;
  strokeWidth?: number;
  animate?: boolean;
}) {
  // Markup must not depend on useReducedMotion() (unknown during SSR → hydration mismatch).
  // Reduced motion is handled in CSS: .wave-draw is forced fully drawn and static.
  const still = !animate;
  return (
    <svg viewBox="0 0 600 80" preserveAspectRatio="none" className={cn("block w-full", className)} aria-hidden focusable={false}>
      <motion.path
        d={WAVE_PATH}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className={still ? undefined : "wave-draw wave-pulse"}
        initial={still ? false : { pathLength: 0, opacity: 0.4 }}
        whileInView={still ? undefined : { pathLength: 1, opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}
