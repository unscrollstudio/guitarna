import type { ReactNode } from "react";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SixStrings } from "@/components/motifs/SixStrings";

/** Inner-page header on paper: kicker, mixed-weight title, intro, soft emerald wash, six-string divider. */
export function PageHero({
  kicker,
  titleA,
  titleB,
  intro,
  children,
  numeral,
  compact = false,
}: {
  kicker: string;
  titleA: string;
  titleB: string;
  intro?: string;
  children?: ReactNode;
  numeral?: string;
  /** Smaller title and tighter spacing, for simple ECSEL-style pages. */
  compact?: boolean;
}) {
  return (
    <section
      className={
        compact
          ? "on-paper grain relative overflow-hidden pt-[calc(var(--header-h)+2.5rem)] md:pt-[calc(var(--header-h)+3.5rem)]"
          : "on-paper grain relative overflow-hidden pt-[calc(var(--header-h)+3.5rem)] md:pt-[calc(var(--header-h)+5rem)]"
      }
    >
      <div aria-hidden className="spotlight -top-40 end-[-10%] h-[520px] w-[620px]" />
      <div aria-hidden className="spotlight -bottom-48 start-[-15%] h-[420px] w-[560px] opacity-70" />
      {numeral ? (
        <span
          aria-hidden
          className="pointer-events-none absolute end-[-2%] top-[calc(var(--header-h)+1rem)] select-none text-[clamp(8rem,22vw,20rem)] font-black leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.5px_rgb(0_135_68/0.25)]"
          dir="ltr"
        >
          {numeral}
        </span>
      ) : null}
      <div className={compact ? "container-x relative pb-10 md:pb-12" : "container-x relative pb-12 md:pb-16"}>
        <p className="kicker mb-6 flex items-center gap-3">
          <span aria-hidden className="inline-block h-px w-8 bg-current opacity-70" />
          {kicker}
        </p>
        <DisplayTitle as="h1" reveal="load" className={compact ? "display-l max-w-4xl" : "display-xl max-w-5xl"} parts={[{ text: titleA }, { text: titleB, bold: true, accent: true }]} />
        {intro ? <p className={compact ? "lede mt-5 max-w-2xl" : "lede mt-7 max-w-2xl"}>{intro}</p> : null}
        {children}
      </div>
      <div className="container-x relative">
        <SixStrings />
      </div>
    </section>
  );
}
