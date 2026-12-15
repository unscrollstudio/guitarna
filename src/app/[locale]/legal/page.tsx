import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { siteConfig, generalEmail, telHref } from "@/config/site.config";
import { LegalShell } from "@/components/shared/LegalShell";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "legal", "/legal");
}

export default async function LegalPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "legalPage" });
  const o = siteConfig.contacts.organiser;
  const email = generalEmail();
  const credits = siteConfig.credits;
  return (
    <LegalShell title={t("title")}>
      <section>
        <h2>{t("organiserTitle")}</h2>
        <p>{t("organiserText")}</p>
        <p>{t("organiserId")}</p>
      </section>
      <section>
        <h2>{t("contactTitle")}</h2>
        <p>
          <a href={telHref(o.phone)} dir="ltr" className="font-semibold text-ink">{o.phone}</a>
          {" · "}
          <a href={`mailto:${email}`} dir="ltr" className="font-semibold text-emerald-700 underline underline-offset-4">{email}</a>
        </p>
      </section>
      <section>
        <h2>{t("venueTitle")}</h2>
        <p>{t("venueText")}</p>
        <p>{t("venueRefs")}</p>
      </section>
      <section>
        <h2>{t("siteTitle")}</h2>
        <p>
          {t("siteText")}{" "}
          {credits.url ? (
            <a href={credits.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 underline underline-offset-4">{credits.name}</a>
          ) : (
            <span className="font-semibold text-ink">{credits.name}</span>
          )}
        </p>
      </section>
    </LegalShell>
  );
}
