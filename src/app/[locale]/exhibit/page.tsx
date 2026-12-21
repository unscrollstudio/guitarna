import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site.config";
import { PageHero } from "@/components/shared/PageHero";
import { FormPanel } from "@/components/shared/FormPanel";
import { ContactCard } from "@/components/shared/ContactCard";
import { Section, SectionHead } from "@/components/ui/Section";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { ScanEventForm } from "@/components/forms/ScanEventForm";
import { getScanEventForm } from "@/lib/scanevent-forms";
import { FretDot } from "@/components/ui/FretDot";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "exhibit", "/exhibit");
}

export default async function ExhibitPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const why = t.raw("exhibitPage.why") as { title: string; text: string }[];
  const who = t.raw("exhibitPage.who") as string[];
  const p = siteConfig.contacts.partnerships;

  return (
    <>
      <PageHero kicker={t("exhibitPage.kicker")} titleA={t("exhibitPage.titleA")} titleB={t("exhibitPage.titleB")} intro={t("exhibitPage.intro")}>
        <div className="mt-9 flex flex-wrap gap-4">
          <a href="#apply" className="btn btn-primary">{t("common.becomeExhibitor")}</a>
        </div>
      </PageHero>

      <Section tone="white">
        <div className="container-x">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((w, i) => (
              <li key={w.title} className="card relative p-6 md:p-7">
                <span className="tabular text-sm font-bold text-emerald-700" dir="ltr">0{i + 1}</span>
                <h2 className="mt-6 text-xl font-black tracking-tight">{w.title}</h2>
                <p className="mt-2 text-slate">{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="paper">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHead kicker={t("exhibitPage.kicker")} className="mb-8 md:mb-10">
              <DisplayTitle as="h2" className="display-m" parts={[{ text: t("exhibitPage.whoTitle"), bold: true }]} />
            </SectionHead>
            <ul className="divide-y divide-ink/10 border-y border-ink/10">
              {who.map((w) => (
                <li key={w} className="flex items-center gap-4 py-4 text-lg font-semibold">
                  <FretDot className="text-emerald-500" />
                  {w}
                </li>
              ))}
            </ul>
          </div>
          <div className="card relative self-start overflow-hidden !rounded-[1.75rem] p-7 md:p-9">
            <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
            <h2 className="text-2xl font-black tracking-tight">{t("exhibitPage.practicalTitle")}</h2>
            <dl className="mt-6 divide-y divide-ink/10">
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <dt className="text-slate">{t("exhibitPage.setup")}</dt>
                <dd className="font-bold">{t("exhibitPage.setupDate")}</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <dt className="text-slate">{t("exhibitPage.openDays")}</dt>
                <dd className="font-bold">
                  {t("common.dateRangeLong")}
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <dt className="text-slate">{t("exhibitPage.teardown")}</dt>
                <dd className="font-bold">{t("exhibitPage.teardownDate")}</dd>
              </div>
            </dl>
            <p className="mt-6 text-sm text-slate">{t("common.venueFull")}</p>
          </div>
        </div>
      </Section>

      <Section tone="white" id="apply">
        <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
          <FormPanel title={t("exhibitPage.formTitle")} intro={t("exhibitPage.formIntro")}>
            <ScanEventForm kind="exhibitor" schema={await getScanEventForm("exhibitor", locale)} />
          </FormPanel>
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
            <ContactCard locale={locale} title={t("exhibitPage.contactTitle")} name={p.name} role={t("contactPage.partnershipsRole")} phone={p.phone} whatsapp={p.whatsapp} email={p.email} />
          </div>
        </div>
      </Section>
    </>
  );
}
