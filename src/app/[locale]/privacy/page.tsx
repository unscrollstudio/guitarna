import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { generalEmail } from "@/config/site.config";
import { LegalShell } from "@/components/shared/LegalShell";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "privacy", "/privacy");
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "privacyPage" });
  const sections = t.raw("sections") as { h: string; p: string }[];
  const email = generalEmail();
  return (
    <LegalShell title={t("title")} updated={t("updated")}>
      {sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          <p>{s.p}</p>
        </section>
      ))}
      <p className="!text-ink">
        {t("contact")}{" "}
        <a href={`mailto:${email}`} className="font-bold text-emerald-700 underline underline-offset-4" dir="ltr">{email}</a>
      </p>
    </LegalShell>
  );
}
