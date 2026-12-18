import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site.config";
import { PageHero } from "@/components/shared/PageHero";
import { FormPanel } from "@/components/shared/FormPanel";
import { ContactCard } from "@/components/shared/ContactCard";
import { ContactForm } from "@/components/forms/ContactForm";
import { Section } from "@/components/ui/Section";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/ui/icons";

const socialIcon = { instagram: InstagramIcon, tiktok: TikTokIcon, facebook: FacebookIcon } as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "contact", "/contact");
}

export default async function ContactPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const C = "contactPage";
  const { organiser: o, partnerships: p } = siteConfig.contacts;
  const socials = siteConfig.socials.filter((s) => s.url);
  return (
    <>
      <PageHero kicker={t(`${C}.kicker`)} titleA={t(`${C}.titleA`)} titleB={t(`${C}.titleB`)} intro={t(`${C}.intro`)} />
      <Section tone="white">
        <div className="container-x">
          <div className="grid gap-5 md:grid-cols-2">
            <ContactCard locale={locale} title={t(`${C}.organisation`)} name={o.name} role={t(`${C}.organisationRole`)} phone={o.phone} whatsapp={siteConfig.whatsapp.number} email={o.email} photo={o.photo} />
            <ContactCard locale={locale} title={t(`${C}.partnerships`)} name={p.name} role={t(`${C}.partnershipsRole`)} phone={p.phone} whatsapp={p.whatsapp} email={p.email} />
          </div>
          <div className="mt-12">
            <h2 className="kicker">{t(`${C}.socials`)}</h2>
            <ul className="mt-5 flex flex-wrap gap-3">
              {socials.map((s) => {
                const Icon = socialIcon[s.id];
                return (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-full border border-ink/15 bg-white px-5 py-3 font-semibold text-ink transition-colors hover:border-emerald-500">
                      <Icon size={18} className="text-emerald-700" />
                      <span dir="ltr">{s.handle}</span>
                      <span className="sr-only">({s.label}, {t("common.opensNewTab")})</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Section>
      <Section tone="paper">
        <div className="container-x max-w-4xl">
          <FormPanel title={t(`${C}.formTitle`)}>
            <ContactForm />
          </FormPanel>
        </div>
      </Section>
    </>
  );
}
