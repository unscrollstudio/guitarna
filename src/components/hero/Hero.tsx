"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { AddToCalendar } from "@/components/ui/AddToCalendar";
import { FreeEntryTag } from "@/components/ui/FreeEntryTag";
import { PinIcon } from "@/components/ui/icons";
import { EditionNumeral } from "@/components/motifs/EditionNumeral";
import { PluckableStrings } from "./PluckableStrings";
import { Countdown } from "./Countdown";
import { ArchPhoto } from "./ArchPhoto";

export function Hero() {
  const t = useTranslations();

  return (
    <section
      aria-labelledby="hero-title"
      className="grain relative isolate overflow-hidden bg-forest-900 pt-[calc(var(--header-h)+2.5rem)] pb-16 [--strings-top:47%] md:pb-24 lg:min-h-[100svh] lg:[--strings-top:66%] lg:pt-[calc(var(--header-h)+3.5rem)]"
    >
      {/* Stage lighting */}
      <div aria-hidden className="spotlight -top-48 end-[-10%] h-[720px] w-[720px] opacity-90 lg:end-[2%]" />
      <div aria-hidden className="spotlight -bottom-64 start-[-20%] h-[560px] w-[760px] opacity-50" />

      <PluckableStrings className="z-20" />

      <div className="container-x relative grid items-center gap-y-14 lg:grid-cols-12 lg:gap-x-10">
        {/* Text column */}
        <div className="relative z-30 lg:col-span-7">
          <p className="kicker fade-up mb-6 flex items-center gap-3" style={{ ["--d" as string]: "60ms" }}>
            <span aria-hidden className="inline-block h-px w-8 bg-current" />
            {t("hero.kicker")}
          </p>

          <DisplayTitle
            as="h1"
            id="hero-title"
            reveal="load"
            className="display-xl"
            parts={[
              { text: t("hero.titleA") },
              { text: t("hero.titleB"), bold: true, accent: true },
              { text: t("hero.titleC") },
            ]}
          />

          <p className="lede fade-up mt-6 max-w-xl" style={{ ["--d" as string]: "380ms" }}>
            {t("hero.subline")}
          </p>

          <div className="fade-up mt-7 flex flex-col gap-3.5" style={{ ["--d" as string]: "480ms" }}>
            <p className="tabular text-[clamp(2rem,4.2vw,3.5rem)] font-black leading-none tracking-[-0.03em]">
              <span dir="ltr" className="inline-block">
                <span className="text-white">07</span>
                <span className="mx-3 font-light text-emerald-300">—</span>
                <span className="text-white">09</span>
                <span className="font-light text-white/60">.01.2027</span>
              </span>
            </p>
            <p className="flex items-start gap-2 text-base font-medium text-white sm:items-center">
              <PinIcon size={20} className="mt-0.5 shrink-0 text-emerald-300 sm:mt-0" />
              <span>
                {t("common.venueShort")}
                <span className="text-mist"> · {t("common.venueCity")}</span>
              </span>
            </p>
            <p className="pt-1">
              <FreeEntryTag />
            </p>
          </div>

          <div className="fade-up mt-8 flex flex-col gap-3 xs:flex-row" style={{ ["--d" as string]: "560ms" }}>
            <Link href="/register" className="btn btn-primary">
              {t("common.registerFree")}
            </Link>
            <Link href="/exhibit" className="btn btn-outline">
              {t("common.becomeExhibitor")}
            </Link>
          </div>

        </div>

        {/* Visual column */}
        <div className="relative z-10 mx-auto w-full max-w-[560px] lg:col-span-5">
          <EditionNumeral className="absolute -top-[20%] end-[-6%] z-0 text-[clamp(12rem,30vw,24rem)] lg:-top-[24%] lg:end-[-14%]" />
          <div aria-hidden className="spotlight -top-24 start-1/2 h-72 w-[120%] -translate-x-1/2 rtl:translate-x-1/2" />
          <div className="relative">
            <ArchPhoto alt={t("hero.photoAlt")} className="relative z-10" />
          </div>
          <div className="fade-up relative z-30 mt-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between lg:mt-14" style={{ ["--d" as string]: "640ms" }}>
            <Countdown />
            <AddToCalendar className="sm:mb-1" />
          </div>
        </div>
      </div>
    </section>
  );
}
