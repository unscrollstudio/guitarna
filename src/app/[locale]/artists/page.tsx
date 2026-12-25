import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { siteConfig } from "@/config/site.config";
import { artists } from "@/content/event";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/shared/PageHero";
import { ArtistCard, DuotoneDefs } from "@/components/shared/ArtistCard";
import { CtaBand } from "@/components/shared/CtaBand";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "artists", "/artists");
}

export default async function ArtistsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  if (!siteConfig.features.showArtists) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  return (
    <>
      <DuotoneDefs />
      <PageHero kicker={t("artistsPage.kicker")} titleA={t("artistsPage.titleA")} titleB={t("artistsPage.titleB")} intro={t("artistsPage.intro")} numeral="02" />

      <section aria-labelledby="mc-title" className="bg-white py-16 md:py-24">
        <div className="container-x">
          <h2 id="mc-title" className="kicker mb-8 text-sm">{t("artistsPage.masterclasses")}</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {artists.map((a) => (
              <li key={a.id}>
                <ArtistCard artist={a} locale={locale} />
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-slate">{t("common.provisional")}</p>
        </div>
      </section>

      <CtaBand title={t("registerPage.titleA") + " " + t("registerPage.titleB")} text={t("registerPage.intro")} href="/register" cta={t("common.registerFree")} />
    </>
  );
}
