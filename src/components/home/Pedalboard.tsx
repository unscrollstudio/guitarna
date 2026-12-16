import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pillars } from "@/content/event";
import { siteConfig } from "@/config/site.config";
import { ArrowIcon } from "@/components/ui/icons";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SectionHead } from "@/components/ui/Section";

const hrefs: Record<(typeof pillars)[number], string> = {
  exhibition: "/exhibitors",
  masterclasses: siteConfig.features.showArtists ? "/artists" : "/program",
  concerts: "/program",
};

function Knob({ label, rot }: { label: string; rot: "a" | "b" }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span
        aria-hidden
        className="relative block size-12 rounded-full border border-white/10 bg-forest-950 shadow-[inset_0_-3px_0_rgb(0_0_0/0.45),0_4px_10px_-4px_rgb(0_0_0/0.8)] md:size-14"
      >
        {/* tick marks */}
        <span className="absolute -inset-1.5 rounded-full border border-dashed border-white/10" />
        <span
          className={
            "absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] " +
            (rot === "a" ? "-rotate-[50deg] group-hover:rotate-[35deg] group-focus-visible:rotate-[35deg]" : "rotate-[20deg] group-hover:rotate-[95deg] group-focus-visible:rotate-[95deg]")
          }
        >
          <span className="absolute start-1/2 top-1.5 h-4 w-[2px] -translate-x-1/2 rounded-full bg-white rtl:translate-x-1/2" />
        </span>
      </span>
      <span className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-mist">{label}</span>
    </div>
  );
}

/** Patch cable between pedals: horizontal on desktop, vertical on mobile. */
function Cable({ last }: { last?: boolean }) {
  return (
    <>
      <svg
        aria-hidden
        className="pointer-events-none absolute start-full top-[34%] z-0 hidden h-28 w-[calc(var(--gap)+28px)] -translate-x-[14px] rtl:translate-x-[14px] lg:block"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {last ? null : (
          <path d="M0 8 C 30 8, 22 92, 50 92 S 70 8, 100 8" fill="none" stroke="#008744" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        )}
      </svg>
      {last ? null : (
        <svg aria-hidden className="pointer-events-none absolute start-1/2 top-full z-0 h-[var(--gap)] w-24 -translate-x-1/2 rtl:translate-x-1/2 lg:hidden" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M50 0 C 50 30, 90 30, 90 50 S 50 70, 50 100" fill="none" stroke="#008744" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        </svg>
      )}
    </>
  );
}

export async function Pedalboard({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "pillars" });
  return (
    <section aria-labelledby="pillars-title" className="on-mint grain relative overflow-hidden section-y">
      <div aria-hidden className="zellige pointer-events-none absolute inset-0 opacity-[0.08] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div aria-hidden className="spotlight start-1/2 top-24 h-[420px] w-[900px] -translate-x-1/2 rtl:translate-x-1/2" />
      <div className="container-x relative">
        <SectionHead kicker={t("kicker")}>
          <DisplayTitle id="pillars-title" className="display-l" parts={[{ text: t("titleA") }, { text: t("titleB"), bold: true }]} />
        </SectionHead>

        {/* The board: a light deck; the pedals on it stay dark physical objects. */}
        <div className="relative rounded-[28px] border border-mint-200 bg-white/80 p-5 shadow-[var(--shadow-card)] [--gap:3.5rem] md:p-8 lg:[--gap:3rem]">
          {/* board rails */}
          <div aria-hidden className="pointer-events-none absolute inset-x-8 top-1/3 hidden h-px bg-ink/[0.08] lg:block" />
          <div aria-hidden className="pointer-events-none absolute inset-x-8 top-2/3 hidden h-px bg-ink/[0.08] lg:block" />

          {/* input / output jacks labels (desktop) */}
          <p aria-hidden className="mb-6 hidden items-center justify-between text-[0.65rem] font-bold uppercase tracking-[0.18em] text-slate lg:flex">
            <span className="flex items-center gap-2"><span className="h-px w-10 bg-emerald-500" />{t("input")}</span>
            <span className="flex items-center gap-2">{t("toStage")}<span className="h-px w-10 bg-emerald-500" /><ArrowIcon size={14} className="flip-rtl text-emerald-700" /></span>
          </p>

          <ul className="grid gap-[var(--gap)] lg:grid-cols-3">
            {pillars.map((p, i) => (
              <li key={p} className="relative">
                <Cable last={i === pillars.length - 1} />
                <Link
                  href={hrefs[p]}
                  className="on-dark group relative z-10 flex h-full flex-col overflow-hidden rounded-[22px] border border-forest-700 bg-forest-800 p-6 text-white shadow-[0_24px_44px_-22px_rgb(10_18_14/0.55)] transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-emerald-500/60 hover:shadow-[0_30px_56px_-24px_rgb(0_107_54/0.5)] focus-visible:-translate-y-1.5 md:p-7"
                >
                  {/* screws */}
                  {["start-3 top-3", "end-3 top-3", "start-3 bottom-3", "end-3 bottom-3"].map((pos) => (
                    <span key={pos} aria-hidden className={`absolute ${pos} size-1.5 rounded-full bg-white/15`} />
                  ))}
                  {/* side jacks */}
                  <span aria-hidden className="absolute -start-px top-[34%] hidden h-5 w-2 rounded-e bg-forest-600 lg:block" />
                  <span aria-hidden className="absolute -end-px top-[34%] hidden h-5 w-2 rounded-s bg-forest-600 lg:block" />

                  <div className="flex items-start justify-between">
                    <div className="flex gap-5">
                      <Knob label={t(`${p}.knobA`)} rot="a" />
                      <Knob label={t(`${p}.knobB`)} rot="b" />
                    </div>
                    <span aria-hidden className="mt-1 flex flex-col items-center gap-1.5">
                      <span className="block size-3 rounded-full bg-forest-600 transition-[background-color,box-shadow] duration-300 group-hover:bg-emerald-300 group-hover:shadow-[0_0_14px_3px_rgb(76_195_138/0.75)] group-focus-visible:bg-emerald-300 group-focus-visible:shadow-[0_0_14px_3px_rgb(76_195_138/0.75)]" />
                      <span className="text-[0.55rem] font-bold uppercase tracking-[0.2em] text-mist">On</span>
                    </span>
                  </div>

                  {/* name plate */}
                  <div className="mt-8 rounded-xl border border-white/10 bg-forest-950/60 px-4 py-3">
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-emerald-300" dir="ltr">{t(`${p}.code`)}</p>
                    <h3 className="mt-1 text-2xl font-black uppercase leading-tight tracking-[-0.02em] rtl:normal-case rtl:tracking-normal">{t(`${p}.name`)}</h3>
                  </div>
                  <p className="mt-5 flex-1 text-[0.95rem] text-mist">{t(`${p}.desc`)}</p>

                  {/* footswitch */}
                  <div className="mt-7 flex items-center justify-between gap-4">
                    <span className="link-arrow text-sm">
                      {t(`${p}.cta`)} <ArrowIcon size={16} className="flip-rtl" />
                    </span>
                    <span aria-hidden className="grid size-14 place-items-center rounded-full border border-white/10 bg-forest-950 shadow-[inset_0_-3px_0_rgb(0_0_0/0.5)] transition-transform duration-200 group-active:scale-95">
                      <span className="size-8 rounded-full border-2 border-white/15 bg-forest-800" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
