import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { venue } from "@/content/event";
import { PageHero } from "@/components/shared/PageHero";
import { OpeningHours } from "@/components/shared/OpeningHours";
import { MapEmbed } from "@/components/shared/MapEmbed";
import { Faq } from "@/components/shared/Faq";
import { CtaBand } from "@/components/shared/CtaBand";
import { Section } from "@/components/ui/Section";
import { ExternalIcon, PinIcon, ClockIcon, CheckIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "visit", "/visit");
}

export default async function VisitPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const V = "visitPage";
  return (
    <>
      <PageHero kicker={t(`${V}.kicker`)} titleA={t(`${V}.titleA`)} titleB={t(`${V}.titleB`)} intro={t(`${V}.intro`)} />

      <Section tone="white">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-5">
            <div className="card flex items-start gap-5 p-6 md:p-7">
              <PinIcon size={24} className="mt-1 shrink-0 text-emerald-700" />
              <div className="min-w-0 flex-1">
                <h2 className="kicker">{t(`${V}.address`)}</h2>
                <p className="mt-2 text-xl font-bold">{t(`${V}.addressValue`)}</p>
                <a href={venue.directionsUrl} target="_blank" rel="noopener noreferrer" className="link-arrow mt-4 inline-flex">
                  {t("common.getDirections")} <ExternalIcon size={16} />
                  <span className="sr-only">{t("common.opensNewTab")}</span>
                </a>
              </div>
              <Image src={venue.logo} alt={venue.name} width={72} height={72} className="hidden h-auto w-[72px] shrink-0 sm:block" />
            </div>
            <div className="card p-6 md:p-7">
              <h2 className="kicker flex items-center gap-2"><ClockIcon size={16} /> {t(`${V}.hours`)}</h2>
              <div className="mt-2">
                <OpeningHours locale={locale} />
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="card p-6">
                <h2 className="text-lg font-black">{t(`${V}.gettingThere`)}</h2>
                <p className="mt-2 text-slate">{t(`${V}.gettingThereText`)}</p>
              </div>
              <div className="card p-6">
                <h2 className="flex items-center gap-2 text-lg font-black"><CheckIcon size={18} className="text-emerald-700" /> {t(`${V}.access`)}</h2>
                <p className="mt-2 text-slate">{t(`${V}.accessText`)}</p>
              </div>
            </div>
          </div>
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
            <MapEmbed />
          </div>
        </div>
      </Section>

      <Section tone="paper" labelledBy="visit-faq">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <h2 id="visit-faq" className="display display-m">{t(`${V}.faqTitle`)}</h2>
          <Faq headingLevel={3} />
        </div>
      </Section>

      <CtaBand title={t("registerPage.titleA") + " " + t("registerPage.titleB")} text={t("registerPage.intro")} href="/register" cta={t("common.registerFree")} />
    </>
  );
}
