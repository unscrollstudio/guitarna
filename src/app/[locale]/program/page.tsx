import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/shared/PageHero";
import { ProgramBoard } from "@/components/program/ProgramBoard";
import { getProgramDays } from "@/lib/scanevent";
import { AddToCalendar } from "@/components/ui/AddToCalendar";
import { CtaBand } from "@/components/shared/CtaBand";
import { EventJsonLd } from "@/components/shared/EventJsonLd";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "program", "/program");
}

export default async function ProgramPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const days = await getProgramDays();   // ScanEvent Manager, static program as a fallback
  return (
    <>
      <EventJsonLd locale={locale} />
      <PageHero kicker={t("programPage.kicker")} titleA={t("programPage.titleA")} titleB={t("programPage.titleB")} intro={t("programPage.intro")}>
        <div className="mt-8">
          <AddToCalendar />
        </div>
      </PageHero>
      <section className="on-paper grain relative pb-24 pt-10 md:pb-32">
        <div className="container-x">
          <ProgramBoard days={days} />
          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2 text-sm text-slate">
            <span aria-hidden className="size-1.5 rounded-full bg-crimson-500" />
            {t("common.provisional")}
          </p>
        </div>
      </section>
      <CtaBand title={t("registerPage.titleA") + " " + t("registerPage.titleB")} text={t("registerPage.intro")} href="/register" cta={t("common.registerFree")} />
    </>
  );
}
