import type { SessionType } from "@/content/event";
import { cn } from "@/lib/cn";

export const typeDot: Record<SessionType, string> = {
  exhibition: "bg-emerald-700",
  masterclass: "border-2 border-emerald-700 bg-transparent",
  showcase: "bg-ink",
  ceremony: "bg-crimson-500",
};

export function SessionTypeTag({ type, label }: { type: SessionType; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-ink rtl:tracking-normal">
      <span aria-hidden className={cn("inline-block size-2 rounded-full", typeDot[type])} />
      {label}
    </span>
  );
}
