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
  const masterclasses = artists.filter((a) => a.group === "masterclass");
  const showcases = artists.filter((a) => a.group === "showcase" && !a.featured);
  const featured = artists.find((a) => a.featured);

  return (
    <>
      <DuotoneDefs />
      <PageHero kicker={t("artistsPage.kicker")} titleA={t("artistsPage.titleA")} titleB={t("artistsPage.titleB")} intro={t("artistsPage.intro")} numeral="02" />

      <section aria-labelledby="mc-title" className="grain bg-forest-900 py-16 md:py-24">
        <div className="container-x">
          <h2 id="mc-title" className="kicker mb-8 text-sm">{t("artistsPage.masterclasses")}</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {masterclasses.map((a) => (
              <li key={a.id}>
                <ArtistCard artist={a} locale={locale} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="sc-title" className="grain bg-forest-950 py-16 md:py-24">
        <div className="container-x">
          <h2 id="sc-title" className="kicker mb-8 text-sm">{t("artistsPage.showcases")}</h2>
          <ul className="grid gap-5 lg:grid-cols-3">
            {showcases.map((a) => (
              <li key={a.id}>
                <ArtistCard artist={a} locale={locale} />
              </li>
            ))}
            {featured ? (
              <li className="lg:col-span-2">
                <p className="kicker mb-3 !text-crimson-500 [filter:brightness(1.6)]">{t("artistsPage.featured")}</p>
                <ArtistCard artist={featured} locale={locale} featured className="border-emerald-500/50 shadow-[0_0_80px_-30px_rgb(0_135_68/0.7)]" />
              </li>
            ) : null}
          </ul>
          <p className="mt-8 text-sm text-mist">{t("common.provisional")}</p>
        </div>
      </section>

      <CtaBand title={t("registerPage.titleA") + " " + t("registerPage.titleB")} text={t("registerPage.intro")} href="/register" cta={t("common.registerFree")} />
    </>
  );
}
