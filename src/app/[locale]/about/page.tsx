import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site.config";
import { venue } from "@/content/event";
import { PageHero } from "@/components/shared/PageHero";
import { Section, SectionHead } from "@/components/ui/Section";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { ArrowIcon } from "@/components/ui/icons";
import { FretDot } from "@/components/ui/FretDot";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "about", "/about");
}

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const A = "aboutPage";
  const objectives = t.raw(`${A}.objectives`) as string[];
  const audiences = t.raw(`${A}.audiences`) as string[];
  const o = siteConfig.contacts.organiser;

  return (
    <>
      <PageHero kicker={t(`${A}.kicker`)} titleA={t(`${A}.titleA`)} titleB={t(`${A}.titleB`)} numeral="02" />

      <Section tone="white">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <h2 className="display display-m">{t(`${A}.conceptTitle`)}</h2>
          <div>
            <p className="text-[clamp(1.2rem,1.9vw,1.6rem)] leading-relaxed text-ink">{t(`${A}.conceptText`)}</p>
            <div className="mt-10 flex items-center gap-5 border-t border-ink/10 pt-8">
              <Image src={venue.logo} alt={venue.name} width={64} height={64} className="h-auto w-16" />
              <div>
                <p className="kicker">{t("common.officialVenue")}</p>
                <p className="mt-1 font-bold">{t("common.venueFull")}</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="paper" labelledBy="vision-h">
        <div className="container-x">
          <SectionHead kicker={t(`${A}.kicker`)}>
            <DisplayTitle as="h2" id="vision-h" className="display-l" parts={[{ text: t(`${A}.visionTitle`), bold: true }]} />
          </SectionHead>
          <ol className="grid gap-4 md:grid-cols-2">
            {objectives.map((ob, i) => (
              <li key={ob} className="card flex gap-5 !rounded-[1.5rem] p-6 md:p-8">
                <span className="tabular text-4xl font-black leading-none text-emerald-700" dir="ltr">0{i + 1}</span>
                <p className="text-lg font-semibold">{ob}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section tone="white" labelledBy="aud-h">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 id="aud-h" className="display display-m">{t(`${A}.audiencesTitle`)}</h2>
            <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
              {audiences.map((a) => (
                <li key={a} className="flex items-start gap-4 py-5 text-lg">
                  <FretDot className="mt-2 text-emerald-500" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative self-start overflow-hidden rounded-[1.75rem] border border-mint-200 bg-mint-100 p-8 md:p-10">
            <div aria-hidden className="zellige absolute inset-0 opacity-[0.08]" />
            <div className="relative">
              <p className="kicker">{t(`${A}.firstTitle`)}</p>
              <p aria-hidden className="mt-4 text-[6rem] font-black leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.5px_rgb(0_135_68/0.6)]" dir="ltr">01</p>
              <p className="mt-4 text-lg text-ink">{t(`${A}.firstText`)}</p>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="paper" labelledBy="org-h">
        <div className="container-x grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <article className="card grid gap-8 p-6 sm:grid-cols-[13rem_1fr] md:p-10">
            {o.photo ? (
              <Image
                src={o.photo}
                alt={o.displayName}
                width={1000}
                height={1000}
                sizes="(min-width: 640px) 208px, 100vw"
                className="aspect-square w-full max-w-[13rem] rounded-2xl object-cover shadow-[0_18px_40px_-24px_rgb(10_18_14/0.45)]"
              />
            ) : (
              <div aria-hidden className="relative grid aspect-[4/5] w-full max-w-[10rem] place-items-center overflow-hidden rounded-2xl bg-mint-100">
                <div className="zellige absolute inset-0 opacity-[0.09]" />
                <span className="relative text-4xl font-black text-emerald-700" dir="ltr">NA</span>
              </div>
            )}
            <div>
              <h2 id="org-h" className="kicker">{t(`${A}.organiserTitle`)}</h2>
              <p className="mt-3 text-3xl font-black tracking-tight">{o.displayName}</p>
              <p className="mt-1 font-medium text-emerald-700">{t(`${A}.organiserRole`)}</p>
              <p className="mt-5 text-slate">{t(`${A}.organiserBio`)}</p>
            </div>
          </article>
          <article className="card flex flex-col p-6 md:p-10">
            <h2 className="kicker">{t(`${A}.partnershipsTitle`)}</h2>
            <p className="mt-4 text-2xl font-black tracking-tight">{siteConfig.contacts.partnerships.displayName}</p>
            <p className="mt-4 text-slate">{t(`${A}.partnershipsText`)}</p>
            <Link href="/partners" className="link-arrow mt-auto pt-8">
              {t("common.partnerWithUs")} <ArrowIcon size={18} className="flip-rtl" />
            </Link>
          </article>
        </div>
      </Section>
    </>
  );
}
