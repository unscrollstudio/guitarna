import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { venue } from "@/content/event";
import { getExhibitors } from "@/lib/scanevent-companies";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/shared/PageHero";
import { StickerWall } from "@/components/shared/StickerWall";
import { ExhibitorDirectory } from "@/components/exhibitors/ExhibitorDirectory";
import { CtaBand } from "@/components/shared/CtaBand";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "exhibitors", "/exhibitors");
}

export default async function ExhibitorsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  return (
    <>
      <PageHero kicker={t("exhibitorsPage.kicker")} titleA={t("exhibitorsPage.titleA")} titleB={t("exhibitorsPage.titleB")} intro={t("exhibitorsPage.intro")} />
      <section className="bg-white pb-16 pt-10 md:pb-24">
        <div className="container-x">
          <StickerWall locale={locale} />
          <div className="card mt-6 flex items-center gap-4 !rounded-2xl p-5">
            <div className="grid size-16 shrink-0 place-items-center rounded-xl border border-ink/[0.08] bg-white p-1.5">
              <Image src={venue.logo} alt="" width={44} height={56} className="h-full w-auto" />
            </div>
            <div>
              <p className="kicker">{t("common.officialVenue")}</p>
              <p className="font-bold">{t("common.venueFull")}</p>
            </div>
          </div>
        </div>
      </section>
      <section aria-labelledby="dir-title" className="on-paper grain relative section-y">
        <div className="container-x">
          <h2 id="dir-title" className="display display-m mb-10"><b>{t("exhibitorsPage.directory")}</b></h2>
          <ExhibitorDirectory exhibitors={await getExhibitors(locale)} />
        </div>
      </section>
      <CtaBand title={t("exhibitorsPage.ctaTitle")} text={t("exhibitorsPage.ctaText")} href="/exhibit" cta={t("common.becomeExhibitor")} />
    </>
  );
}
