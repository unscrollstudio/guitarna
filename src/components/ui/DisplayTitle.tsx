"use client";
import { useEffect, useRef, type ElementType } from "react";
import { cn } from "@/lib/cn";

export type TitlePart = { text: string; bold?: boolean; accent?: boolean };

interface Props {
  parts: TitlePart[];
  as?: ElementType;
  className?: string;
  /** "inview" reveals on scroll; "load" plays immediately (hero); "none" is static. */
  reveal?: "inview" | "load" | "none";
  id?: string;
}

/** Mixed-weight display title (300 + 900), word-by-word mask reveal. */
export function DisplayTitle({ parts, as: Tag = "h2", className, reveal = "inview", id }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reveal !== "inview" || !ref.current) return;
    const el = ref.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.setAttribute("data-inview", "");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reveal]);

  let i = 0;
  const filtered = parts.filter((p) => p.text.trim().length > 0);
  return (
    <Tag
      ref={ref}
      id={id}
      className={cn("display", reveal === "inview" && "reveal", reveal === "load" && "reveal hero-rise", className)}
      data-inview={reveal === "inview" ? undefined : ""}
    >
      {filtered.map((part, pi) => {
        const words = part.text.trim().split(/\s+/);
        const Wrap = part.bold ? "b" : "span";
        return (
          <Wrap key={pi} className={cn(part.accent && "text-emerald-500")}>
            {words.map((w, wi) => (
              <span key={wi}>
                <span className="w">
                  <span style={{ ["--i" as string]: i++ }}>{w}</span>
                </span>
                {wi < words.length - 1 ? " " : null}
              </span>
            ))}
            {pi < filtered.length - 1 ? " " : null}
          </Wrap>
        );
      })}
    </Tag>
  );
}
