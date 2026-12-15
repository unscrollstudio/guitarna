import { cn } from "@/lib/cn";

/** The giant outlined "02" edition numeral. */
export function EditionNumeral({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none select-none font-black leading-none tracking-[-0.06em]", className)}
      style={{ color: "transparent", WebkitTextStroke: "1.5px rgb(0 135 68 / 0.38)", fontFamily: "var(--font-inter)" }}
    >
      02
    </span>
  );
}
