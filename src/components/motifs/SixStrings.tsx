import { cn } from "@/lib/cn";

/** Static six-string divider: 1px lines, white 12–18%, one emerald. */
export function SixStrings({ className, emeraldIndex = 3 }: { className?: string; emeraldIndex?: number }) {
  return (
    <div aria-hidden className={cn("flex w-full flex-col gap-[7px] py-2", className)}>
      {Array.from({ length: 6 }, (_, i) => (
        <span
          key={i}
          className="block w-full"
          style={{
            height: i < 3 ? (i === 0 ? 2 : 1.5) : 1,
            background: i === emeraldIndex ? "rgb(76 195 138 / 0.55)" : `rgb(255 255 255 / ${0.12 + i * 0.012})`,
          }}
        />
      ))}
    </div>
  );
}
