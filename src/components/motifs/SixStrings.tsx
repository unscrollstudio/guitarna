import { cn } from "@/lib/cn";

/**
 * Static six-string divider: 1px lines in the current text colour (ink on light) at 10–12%,
 * thicker strings slightly darker, and one emerald string.
 */
export function SixStrings({ className, emeraldIndex = 3 }: { className?: string; emeraldIndex?: number }) {
  return (
    <div aria-hidden className={cn("flex w-full flex-col gap-[7px] py-2 text-ink", className)}>
      {Array.from({ length: 6 }, (_, i) => (
        <span
          key={i}
          className={cn("block w-full", i === emeraldIndex ? "bg-emerald-500" : "bg-current")}
          style={{
            height: i < 3 ? (i === 0 ? 2 : 1.5) : 1,
            opacity: i === emeraldIndex ? 0.45 : 0.12 - i * 0.004,
          }}
        />
      ))}
    </div>
  );
}
