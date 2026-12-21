import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/shared/PageHero";
import { FormPanel } from "@/components/shared/FormPanel";
import { ScanEventForm } from "@/components/forms/ScanEventForm";
import { getScanEventForm } from "@/lib/scanevent-forms";
import { OpeningHours } from "@/components/shared/OpeningHours";
import { CheckIcon, PinIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "register", "/register");
}

export default async function RegisterPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  return (
    <>
      <PageHero kicker={t("registerPage.kicker")} titleA={t("registerPage.titleA")} titleB={t("registerPage.titleB")} intro={t("registerPage.intro")}>
        <p className="mt-8 inline-flex max-w-2xl items-start gap-3 rounded-2xl border border-mint-200 bg-mint-100 px-5 py-4 text-sm text-ink">
          <CheckIcon size={18} className="mt-0.5 shrink-0 text-emerald-700" />
          {t("registerPage.googleFormNote")}
        </p>
      </PageHero>
      <section className="bg-white pb-24 pt-12 md:pb-32">
        <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-14">
          <FormPanel title={t("registerPage.formTitle")}>
            <ScanEventForm kind="visitor" schema={await getScanEventForm("visitor", locale)} />
          </FormPanel>
          <aside className="flex flex-col gap-6 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
            <div className="card !border-mint-200 !bg-mint-100 p-6">
              <p className="kicker">{t("common.freeEntry")}</p>
              <p className="mt-3 text-xl font-black">{t("common.dateRangeLong")}</p>
              <p className="mt-3 flex items-start gap-2 text-slate">
                <PinIcon size={18} className="mt-0.5 shrink-0 text-emerald-700" />
                {t("common.venueFull")}
              </p>
            </div>
            <div className="card !border-mint-200 !bg-mint-100 px-6 py-3">
              <p className="kicker pt-3">{t("visitPage.hours")}</p>
              <OpeningHours locale={locale} />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
