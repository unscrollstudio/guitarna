import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Raised panel that hosts a form, with the charter emerald band on top. */
export function FormPanel({ title, intro, children, className, id }: { title: string; intro?: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <div id={id} className={cn("relative overflow-hidden rounded-[1.75rem] border border-forest-700 bg-forest-800 p-6 sm:p-8 md:p-10", className)}>
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
      <h2 className="text-2xl font-black tracking-tight md:text-3xl">{title}</h2>
      {intro ? <p className="mt-3 max-w-2xl text-mist">{intro}</p> : null}
      <div className="mt-8">{children}</div>
    </div>
  );
}
