import type { Metadata } from "next";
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
import { VenueBlock } from "@/components/home/VenueBlock";
import { FaqSection } from "@/components/home/FaqSection";
import { FinalCta } from "@/components/home/FinalCta";
import { EventJsonLd } from "@/components/shared/EventJsonLd";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "home", "");
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <EventJsonLd locale={locale} />
      <Hero />
      <MarqueeBand locale={locale} />
      <KeyNumbers locale={locale} />
      <AboutBrief locale={locale} />
      <Pedalboard locale={locale} />
      <ProgramTeaser locale={locale} />
      {siteConfig.features.showArtists ? <ArtistsRow locale={locale} /> : null}
      <WhyTakePart locale={locale} />
      <ExhibitorsBlock locale={locale} />
      <VenueBlock locale={locale} />
      <FaqSection locale={locale} />
      <FinalCta locale={locale} />
    </>
  );
}
