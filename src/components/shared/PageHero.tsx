import type { ReactNode } from "react";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SixStrings } from "@/components/motifs/SixStrings";
import { cn } from "@/lib/cn";

/** Inner-page header: kicker, mixed-weight title, intro, six-string divider. */
export function PageHero({
  kicker,
  titleA,
  titleB,
  intro,
  tone = "dark",
  children,
  numeral,
}: {
  kicker: string;
  titleA: string;
  titleB: string;
  intro?: string;
  tone?: "dark" | "paper";
  children?: ReactNode;
  numeral?: string;
}) {
  const dark = tone === "dark";
  return (
    <section className={cn("relative overflow-hidden pt-[calc(var(--header-h)+3.5rem)] md:pt-[calc(var(--header-h)+5rem)]", dark ? "grain bg-forest-900 text-white" : "on-paper")}>
      {dark ? <div aria-hidden className="spotlight -top-40 end-[-10%] h-[520px] w-[620px]" /> : null}
      {numeral ? (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute end-[-2%] top-[calc(var(--header-h)+1rem)] select-none text-[clamp(8rem,22vw,20rem)] font-black leading-none tracking-[-0.06em] text-transparent",
            dark ? "[-webkit-text-stroke:1.5px_rgb(0_135_68/0.35)]" : "[-webkit-text-stroke:1.5px_rgb(0_135_68/0.3)]",
          )}
          dir="ltr"
        >
          {numeral}
        </span>
      ) : null}
      <div className="container-x relative pb-12 md:pb-16">
        <p className="kicker mb-6 flex items-center gap-3">
          <span aria-hidden className="inline-block h-px w-8 bg-current opacity-70" />
          {kicker}
        </p>
        <DisplayTitle as="h1" reveal="load" className="display-xl max-w-5xl" parts={[{ text: titleA }, { text: titleB, bold: true, accent: dark }]} />
        {intro ? <p className="lede mt-7 max-w-2xl">{intro}</p> : null}
        {children}
      </div>
      <div className={cn("container-x", !dark && "opacity-60 [&_span]:!bg-ink/20")}>
        <SixStrings />
      </div>
    </section>
  );
}
