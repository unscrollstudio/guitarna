import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { days, type Artist } from "@/content/event";
import { slotLabel } from "@/lib/format";
import { AcousticIcon, ArrowIcon, ElectricIcon, MandoleIcon, MicIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const instrumentIcon = { acoustic: AcousticIcon, electric: ElectricIcon, mandole: MandoleIcon, mic: MicIcon } as const;

/** Emerald-on-paper duotone for artist photos (never shown raw): shadows #006B36, highlights paper #F2F8F4. */
export function DuotoneDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable={false}>
      <filter id="emerald-duotone" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0 0.949" />
          <feFuncG type="table" tableValues="0.42 0.973" />
          <feFuncB type="table" tableValues="0.212 0.957" />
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

export async function ArtistCard({ artist, locale, className }: { artist: Artist; locale: string; className?: string }) {
  const t = await getTranslations({ locale });
  const Icon = instrumentIcon[artist.instrument];
  const dp = { day: t("dayparts.day"), evening: t("dayparts.evening") };
  const slots = artist.sessionIds.map((id) => {
    const day = days.find((d) => d.sessions.some((s) => s.id === id))!;
    const session = day.sessions.find((s) => s.id === id)!;
    return { id, day: `${t(`days.${day.id}.weekday`)} ${t(`days.${day.id}.date`).split(" ")[0]}`, time: slotLabel(session.slot, locale, dp) };
  });

  return (
    <article className={cn("card card-hover group relative flex h-full flex-col overflow-hidden !rounded-[1.5rem]", className)}>
      <div className="relative aspect-square overflow-hidden bg-mint-100">
        <Image
          src={artist.photo}
          alt={artist.name}
          fill
          sizes="(min-width: 1024px) 33vw, 90vw"
          className="object-cover"
          style={{ filter: "url(#emerald-duotone) contrast(1.05)", objectPosition: artist.photoPosition }}
        />
        <div aria-hidden className="absolute inset-0 opacity-20 mix-blend-multiply [background-image:radial-gradient(rgb(10_18_14)_1px,transparent_1.4px)] [background-size:4px_4px]" />
      </div>

      <div className="relative flex flex-1 flex-col p-6 md:p-8">
        <div aria-hidden className="zellige pointer-events-none absolute inset-0 opacity-[0.08] [mask-image:linear-gradient(to_bottom,transparent,black)]" />
        <div className="relative flex items-start justify-between gap-4">
          <p className="kicker">{t(`artistsPage.subjects.${artist.discipline}`)}</p>
          <Icon size={52} className="shrink-0 text-emerald-500 transition-transform duration-500 group-hover:-rotate-6" />
        </div>
        <h3 className="relative mt-6 text-[clamp(2rem,3.2vw,2.6rem)] text-ink">
          <NameLines name={artist.name} />
        </h3>
        {artist.project ? <p className="relative mt-2 text-lg font-medium text-emerald-700">({artist.project})</p> : null}
        <div className="relative mt-auto pt-6">
          <div className="border-t border-ink/[0.08] pt-5 text-sm">
            {slots.length ? (
              slots.map((s) => (
                <p key={s.id} className="text-slate">
                  {s.day} · <span dir="ltr">{s.time}</span>
                </p>
              ))
            ) : (
              <p className="text-slate">{t("artistsPage.scheduleTbc")}</p>
            )}
            {artist.access === "site" ? (
              <Link href="/register" className="link-arrow mt-3">
                {t("artistsPage.access.site")} <ArrowIcon size={16} className="flip-rtl" />
              </Link>
            ) : (
              <p className="mt-3 font-semibold text-ink">{t("artistsPage.access.invitation")}</p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
