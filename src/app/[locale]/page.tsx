import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { siteConfig } from "@/config/site.config";
import { pageMetadata } from "@/lib/seo";
import { Hero } from "@/components/hero/Hero";
import { MarqueeBand } from "@/components/home/MarqueeBand";
import { KeyNumbers } from "@/components/home/KeyNumbers";
import { AboutBrief } from "@/components/home/AboutBrief";
import { Pedalboard } from "@/components/home/Pedalboard";
import { ProgramTeaser } from "@/components/home/ProgramTeaser";
import { ArtistsRow } from "@/components/home/ArtistsRow";
import { WhyTakePart } from "@/components/home/WhyTakePart";
import { ExhibitorsBlock } from "@/components/home/ExhibitorsBlock";
import { PartnersBlock } from "@/components/home/PartnersBlock";
import { GalleryBlock } from "@/components/home/GalleryBlock";
import { getGallery } from "@/lib/scanevent";
import { VenueBlock } from "@/components/home/VenueBlock";
import { FaqSection } from "@/components/home/FaqSection";
import { FinalCta } from "@/components/home/FinalCta";
import { EventJsonLd } from "@/components/shared/EventJsonLd";
import { SixStrings } from "@/components/motifs/SixStrings";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "home", "");
}

type Tone = "white" | "paper";

/** The six-strings divider (ink 10–12%) closing a white section before the next canvas. */
function StringsDivider() {
  return (
    <div aria-hidden className="bg-white">
      <div className="container-x">
        <SixStrings />
      </div>
    </div>
  );
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const gallery = await getGallery();   // ScanEvent Manager (photos and YouTube videos)

  // Background rhythm: paper hero → emerald marquee → paper numbers → white / mint pedalboard / white,
  // then white and paper alternate (whatever the artists flag) → mint final CTA → dark footer.
  const alternating: ((tone: Tone) => ReactNode)[] = [
    ...(siteConfig.features.showArtists ? [(tone: Tone) => <ArtistsRow locale={locale} tone={tone} />] : []),
    (tone) => <WhyTakePart locale={locale} tone={tone} />,
    (tone) => <ExhibitorsBlock locale={locale} tone={tone} />,
    (tone) => <PartnersBlock locale={locale} tone={tone} />,
    // Gallery from the ScanEvent Manager, right under the partners; left out (no empty band) until something is added.
    ...(gallery.photos.length || gallery.videos.length ? [(tone: Tone) => <GalleryBlock locale={locale} gallery={gallery} tone={tone} />] : []),
    (tone) => <VenueBlock locale={locale} tone={tone} />,
    (tone) => <FaqSection locale={locale} tone={tone} />,
  ];

  return (
    <>
      <EventJsonLd locale={locale} />
      <Hero />
      <MarqueeBand locale={locale} />
      <KeyNumbers locale={locale} />
      <AboutBrief locale={locale} tone="white" />
      <StringsDivider />
      <Pedalboard locale={locale} />
      <ProgramTeaser locale={locale} tone="white" />
      <StringsDivider />
      {alternating.map((render, i) => {
        const tone: Tone = i % 2 === 0 ? "paper" : "white";
        return (
          <Fragment key={i}>
            {render(tone)}
            {tone === "white" ? <StringsDivider /> : null}
          </Fragment>
        );
      })}
      <FinalCta locale={locale} />
    </>
  );
}
