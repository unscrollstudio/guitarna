import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * White card that hosts a form, with the charter emerald band on top.
 * `embedded`: the form (from the ScanEvent Manager) carries its own title, so the heading is kept for screen readers only.
 */
export function FormPanel({ title, intro, children, className, id, embedded = false }: { title: string; intro?: string; children: ReactNode; className?: string; id?: string; embedded?: boolean }) {
  if (embedded) {
    return (
      <div id={id} className={cn("card relative overflow-hidden !rounded-[1.75rem] px-1 pb-2 pt-3 sm:px-3 sm:pt-4", className)}>
        <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
        <h2 className="sr-only">{title}</h2>
        {children}
      </div>
    );
  }
  return (
    <div id={id} className={cn("card relative overflow-hidden !rounded-[1.75rem] p-6 sm:p-8 md:p-10", className)}>
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
      <h2 className="text-2xl font-black tracking-tight md:text-3xl">{title}</h2>
      {intro ? <p className="mt-3 max-w-2xl text-slate">{intro}</p> : null}
      <div className="mt-8">{children}</div>
    </div>
  );
}
