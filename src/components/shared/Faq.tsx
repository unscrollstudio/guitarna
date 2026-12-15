"use client";
import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { PlusIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** WAI-ARIA accordion (buttons + regions). */
export function Faq({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const t = useTranslations("faq");
  const items = t.raw("items") as { q: string; a: string }[];
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  const H = (headingLevel === 2 ? "h2" : "h3") as "h2" | "h3";

  return (
    <div className="divide-y divide-ink/15 border-y border-ink/15">
      {items.map((it, i) => {
        const isOpen = open === i;
        const btn = `${base}-b${i}`;
        const panel = `${base}-p${i}`;
        return (
          <div key={i}>
            <H className="m-0">
              <button
                id={btn}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-6 text-start text-lg font-bold md:text-xl"
              >
                <span>{it.q}</span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full border transition-[transform,background-color,color] duration-300",
                    isOpen ? "rotate-45 border-ink bg-ink text-white" : "border-ink/25",
                  )}
                >
                  <PlusIcon size={18} />
                </span>
              </button>
            </H>
            <div
              id={panel}
              role="region"
              aria-labelledby={btn}
              hidden={!isOpen}
              className="max-w-3xl pb-7 pe-14 text-[1.05rem] leading-relaxed text-slate"
            >
              {it.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
