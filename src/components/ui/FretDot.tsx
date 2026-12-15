import { cn } from "@/lib/cn";

/** Fret inlay dot: used as bullets, step markers and type colour codes. */
export function FretDot({ className, variant = "solid" }: { className?: string; variant?: "solid" | "ring" | "double" }) {
  if (variant === "double")
    return (
      <span aria-hidden className={cn("inline-flex shrink-0 gap-[3px]", className)}>
        <span className="size-[7px] rounded-full bg-current" />
        <span className="size-[7px] rounded-full bg-current" />
      </span>
    );
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2.5 shrink-0 rounded-full",
        variant === "solid" ? "bg-current" : "border-2 border-current",
        className,
      )}
    />
  );
}
