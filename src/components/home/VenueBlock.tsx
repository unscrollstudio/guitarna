import { getTranslations } from "next-intl/server";
import { venue } from "@/content/event";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { OpeningHours } from "@/components/shared/OpeningHours";
import { MapEmbed } from "@/components/shared/MapEmbed";
import { ExternalIcon, PinIcon } from "@/components/ui/icons";
import { toneClass, type Tone } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

export async function VenueBlock({ locale, tone = "white" }: { locale: string; tone?: Tone }) {
  const t = await getTranslations({ locale });
  return (
    <section aria-labelledby="venue-title" className={cn("relative section-y", toneClass(tone))}>
      <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col">
          <p className="kicker mb-6 flex items-center gap-3">
            <span aria-hidden className="inline-block h-px w-8 bg-current opacity-70" />
            {t("venue.kicker")}
          </p>
          <DisplayTitle id="venue-title" className="display-m" parts={[{ text: t("venue.titleA") }, { text: t("venue.titleB"), bold: true }]} />
          <p className="mt-5 flex items-center gap-2 text-lg text-slate">
            <PinIcon size={20} className="shrink-0 text-emerald-700" /> {t("venue.address")}
          </p>
          <h3 className="kicker mt-10 mb-2">{t("venue.hoursTitle")}</h3>
          <OpeningHours locale={locale} />
          <a href={venue.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-8 self-start">
            {t("common.getDirections")} <ExternalIcon size={18} />
            <span className="sr-only">{t("common.opensNewTab")}</span>
          </a>
        </div>
        <MapEmbed />
      </div>
    </section>
  );
}
