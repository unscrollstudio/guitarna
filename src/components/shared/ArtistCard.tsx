import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { allSessions, type Artist } from "@/content/event";
import { slotLabel } from "@/lib/format";
import { AcousticIcon, ElectricIcon, MandoleIcon, MicIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const instrumentIcon = { acoustic: AcousticIcon, electric: ElectricIcon, mandole: MandoleIcon, mic: MicIcon } as const;

/** Emerald duotone filter for artist photos (never shown raw). */
export function DuotoneDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable={false}>
      <filter id="emerald-duotone" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.024 0.30" />
          <feFuncG type="table" tableValues="0.071 0.92" />
          <feFuncB type="table" tableValues="0.055 0.55" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

/** Splits a name for mixed weights: first word light, rest black. */
function NameLines({ name }: { name: string }) {
  const [first, ...rest] = name.split(" ");
  return (
    <span className="display block !leading-[0.95]">
      {rest.length ? (
        <>
          <span className="block">{first}</span>
          <b className="block">{rest.join(" ")}</b>
        </>
      ) : (
        <b className="block">{first}</b>
      )}
    </span>
  );
}

export async function ArtistCard({ artist, locale, featured = false, className }: { artist: Artist; locale: string; featured?: boolean; className?: string }) {
  const t = await getTranslations({ locale });
  const session = allSessions.find((s) => s.id === artist.sessionId)!;
  const Icon = instrumentIcon[artist.instrument];
  const types = session.types.map((ty) => t(`sessionTypes.${ty}`)).join(" + ");

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-forest-700 bg-forest-800 transition-colors duration-300 hover:border-emerald-500/60",
        featured ? "min-h-[26rem] md:flex-row" : "min-h-[25rem]",
        className,
      )}
    >
      {artist.photo ? (
        <div className={cn("relative overflow-hidden bg-forest-950", featured ? "aspect-[4/3] md:aspect-auto md:w-1/2" : "aspect-[4/3]")}>
          <Image src={artist.photo} alt={artist.name} fill sizes="(min-width: 1024px) 33vw, 90vw" className="object-cover" style={{ filter: "url(#emerald-duotone) contrast(1.1)" }} />
          <div aria-hidden className="absolute inset-0 opacity-40 mix-blend-multiply [background-image:radial-gradient(rgb(10_18_14)_1px,transparent_1.4px)] [background-size:4px_4px]" />
        </div>
      ) : null}

      <div className={cn("relative flex flex-1 flex-col p-6 md:p-8", featured && "md:justify-between")}>
        <div aria-hidden className="zellige pointer-events-none absolute inset-0 opacity-[0.09] [mask-image:linear-gradient(to_bottom,transparent,black)]" />
        <div className="relative flex items-start justify-between gap-4">
          <p className="kicker">{types}</p>
          <Icon size={featured ? 64 : 52} className="shrink-0 text-emerald-300/80 transition-transform duration-500 group-hover:-rotate-6" />
        </div>
        <h3 className={cn("relative mt-auto pt-10 text-white", featured ? "text-[clamp(2.75rem,6vw,5.5rem)]" : "text-[clamp(2rem,3.2vw,2.6rem)]")}>
          <NameLines name={artist.name} />
        </h3>
        {artist.project ? <p className="relative mt-2 text-lg font-medium text-emerald-300">({artist.project})</p> : null}
        {artist.alias ? <p className="relative text-sm text-mist">{artist.alias}</p> : null}
        {featured ? <p className="relative mt-5 max-w-md text-mist">{t("artistsPage.featuredText")}</p> : null}
        <p className="relative mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-forest-700 pt-5 text-sm">
          <span className="font-semibold text-white">{t(`disciplines.${artist.discipline}`)}</span>
          <span className="text-mist">
            {t(`days.${artist.dayId}.weekday`)} {t(`days.${artist.dayId}.date`).split(" ")[0]} · {slotLabel(session.slot, locale, { day: t("dayparts.day"), evening: t("dayparts.evening") })}
          </span>
        </p>
      </div>
    </article>
  );
}
