import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { artists } from "@/content/event";
import { ArtistCard, DuotoneDefs } from "@/components/shared/ArtistCard";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SectionHead, toneClass, type Tone } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { ArrowIcon } from "@/components/ui/icons";

/** Horizontal scroll-snap row of artist cards (behind features.showArtists). */
export async function ArtistsRow({ locale, tone = "paper" }: { locale: string; tone?: Tone }) {
  const t = await getTranslations({ locale });
  const order = ["mehdi", "nazim", "yani", "bbblues", "kamal", "lotfi", "rainarai"];
  const list = order.map((id) => artists.find((a) => a.id === id)!);
  return (
    <section aria-labelledby="artists-preview" className={cn("relative overflow-hidden section-y", toneClass(tone))}>
      <DuotoneDefs />
      <div className="container-x">
        <SectionHead
          kicker={t("artistsPreview.kicker")}
          aside={
            <Link href="/artists" className="link-arrow">
              {t("common.allArtists")} <ArrowIcon size={18} className="flip-rtl" />
            </Link>
          }
        >
          <DisplayTitle id="artists-preview" className="display-l" parts={[{ text: t("artistsPreview.titleA") }, { text: t("artistsPreview.titleB"), bold: true }]} />
        </SectionHead>
      </div>
      <div className="container-x !pe-0">
        <ul
          className="no-scrollbar -my-4 flex snap-x snap-mandatory gap-5 overflow-x-auto py-4 pe-[var(--gutter)] scroll-ps-[var(--gutter)]"
          aria-label={t("artistsPreview.kicker")}
          data-lenis-prevent-horizontal
        >
          {list.map((a) => (
            <li key={a.id} className="w-[82%] max-w-[22rem] shrink-0 snap-start sm:w-[22rem]">
              <ArtistCard artist={a} locale={locale} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
