import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "dark" | "darker" | "raised" | "paper" | "emerald";
const tones: Record<Tone, string> = {
  dark: "bg-forest-900 text-white grain",
  darker: "bg-forest-950 text-white grain",
  raised: "bg-forest-800 text-white grain",
  paper: "on-paper",
  emerald: "bg-emerald-500 text-white",
};

export function Section({
  tone = "dark",
  className,
  children,
  id,
  labelledBy,
  padded = true,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
  id?: string;
  labelledBy?: string;
  padded?: boolean;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("relative", tones[tone], padded && "section-y", className)}>
      {children}
    </section>
  );
}

export function SectionHead({
  kicker,
  children,
  aside,
  className,
}: {
  kicker: string;
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-12 flex flex-col gap-6 md:mb-16 lg:flex-row lg:items-end lg:justify-between", className)}>
      <div className="max-w-4xl">
        <p className="kicker mb-5 flex items-center gap-3">
          <span aria-hidden className="inline-block h-px w-8 bg-current opacity-70" />
          {kicker}
        </p>
        {children}
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </div>
  );
}
