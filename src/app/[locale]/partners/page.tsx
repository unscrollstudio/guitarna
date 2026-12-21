import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site.config";
import { channels, event, matrixRows, packs, processSteps, socialAudience, sponsors, type PackId } from "@/content/event";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";
import { PageHero } from "@/components/shared/PageHero";
import { FormPanel } from "@/components/shared/FormPanel";
import { ContactCard } from "@/components/shared/ContactCard";
import { Section, SectionHead } from "@/components/ui/Section";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { ScanEventForm } from "@/components/forms/ScanEventForm";
import { getScanEventForm } from "@/lib/scanevent-forms";
import { PartnersBlock } from "@/components/home/PartnersBlock";
import { CheckIcon, FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "partners", "/partners");
}

const channelNo: Record<(typeof channels)[number], string> = { signage: "01", video: "02", web: "03", press: "04" };

export default async function PartnersPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const P = "partnersPage";
  const p = siteConfig.contacts.partnerships;
  const audience = [
    { id: "tiktok", label: "TikTok", n: socialAudience.tiktok, Icon: TikTokIcon },
    { id: "facebook", label: "Facebook", n: socialAudience.facebook, Icon: FacebookIcon },
    { id: "instagram", label: "Instagram", n: socialAudience.instagram, Icon: InstagramIcon },
  ];
  const tiers: PackId[] = ["premium", "official", "associate"];
  const showSponsors = siteConfig.features.showSponsors && sponsors.length > 0;

  // Simple, ECSEL-style page: header → our partners → why partner → packs → (sponsors) → contact.
  return (
    <>
      <PageHero compact kicker={t(`${P}.kicker`)} titleA={t(`${P}.titleA`)} titleB={t(`${P}.titleB`)} intro={t(`${P}.intro`)}>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#talk" className="btn btn-primary">{t("common.partnerWithUs")}</a>
        </div>
      </PageHero>

      {/* our partners first (same grid as the home page) */}
      <PartnersBlock locale={locale} tone="white" />

      {/* why partner: four visibility channels + the community, in one block */}
      <Section tone="paper" labelledBy="channels-h">
        <div className="container-x">
          <SectionHead kicker="360°">
            <DisplayTitle as="h2" id="channels-h" className="display-l" parts={[{ text: t(`${P}.channelsTitle`), bold: true }]} />
          </SectionHead>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {channels.map((c) => (
              <li key={c} className="card card-hover flex flex-col p-6">
                <span aria-hidden className="stat-tile grid size-11 place-items-center rounded-xl text-sm font-black text-white tabular" dir="ltr">{channelNo[c]}</span>
                <h3 className="mt-5 text-lg font-black tracking-tight">{t(`${P}.channels.${c}.title`)}</h3>
                <ul className="mt-3 grid gap-2">
                  {(t.raw(`${P}.channels.${c}.items`) as string[]).slice(0, 3).map((it) => (
                    <li key={it} className="flex items-start gap-2.5 text-sm text-slate">
                      <CheckIcon size={15} className="mt-0.5 shrink-0 text-emerald-700" />
                      {it}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-mint-200 bg-mint-100 px-6 py-5 md:flex-row md:items-center md:justify-between">
            <p className="flex items-baseline gap-3">
              <span className="tabular text-3xl font-black tracking-tight text-emerald-700" dir="ltr">+{formatNumber(event.communityFollowers, locale)}</span>
              <span className="text-slate">{t(`${P}.audienceTotal`)}</span>
            </p>
            <ul className="flex flex-wrap gap-2" aria-label={t(`${P}.audience`)}>
              {audience.map((a) => (
                <li key={a.id} className="flex items-center gap-2 rounded-full border border-mint-200 bg-white px-3.5 py-1.5 text-sm">
                  <a.Icon size={16} className="text-emerald-700" />
                  <span className="font-semibold">{a.label}</span>
                  <span className="tabular text-slate" dir="ltr">{formatNumber(a.n, locale)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* packs: each card carries its own benefits (no separate comparison table) */}
      <Section tone="white" labelledBy="packs-h">
        <div className="container-x">
          <SectionHead kicker={t(`${P}.kicker`)}>
            <DisplayTitle as="h2" id="packs-h" className="display-l" parts={[{ text: t(`${P}.packsTitle`), bold: true }]} />
            <p className="lede mt-5 max-w-2xl">{t(`${P}.packsIntro`)}</p>
          </SectionHead>
          <div className="grid items-start gap-5 lg:grid-cols-3">
            {packs.map((pk) => (
              <article
                key={pk.id}
                aria-labelledby={`pack-${pk.id}`}
                className={cn(
                  "card relative flex h-full flex-col !rounded-3xl p-7",
                  pk.highlighted && "!border-2 !border-emerald-500 shadow-[0_30px_60px_-30px_rgb(0_107_54/0.45)]",
                )}
              >
                {pk.highlighted ? <span className="ticket-label absolute -top-3.5 start-7">{t(`${P}.recommended`)}</span> : null}
                <p className="text-sm font-bold text-emerald-700">{t(`${P}.packs.${pk.id}.label`)}</p>
                <h3 id={`pack-${pk.id}`} className="mt-2 text-xl font-black tracking-tight md:text-2xl">{t(`${P}.packs.${pk.id}.name`)}</h3>
                <p className="mt-3 text-sm text-slate">{t(`${P}.packs.${pk.id}.focus`)}</p>
                <dl className="mt-6 grid gap-3.5 border-t border-ink/10 pt-6">
                  {matrixRows.map((r) => (
                    <div key={r} className="flex items-start gap-3">
                      <CheckIcon size={16} className="mt-0.5 shrink-0 text-emerald-700" />
                      <div className="min-w-0">
                        <dt className="text-xs font-bold uppercase tracking-[0.08em] text-ink rtl:normal-case rtl:tracking-normal">{t(`${P}.matrix.${r}.label`)}</dt>
                        <dd className="mt-0.5 text-sm text-slate">{t(`${P}.matrix.${r}.${pk.id}`)}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
                <a href="#talk" className={cn("btn btn-sm mt-auto self-start", pk.highlighted ? "btn-primary" : "btn-outline")} style={{ marginTop: "2rem" }}>
                  {t("common.partnerWithUs")}
                </a>
              </article>
            ))}
          </div>

          {/* exclusive option: one slim line */}
          <div className="relative mt-6 flex flex-col gap-4 overflow-hidden rounded-3xl bg-emerald-700 px-7 py-6 text-white md:flex-row md:items-center md:justify-between md:px-10">
            <div aria-hidden className="zellige zellige-white absolute inset-0 opacity-[0.12]" />
            <div className="relative max-w-3xl">
              <p className="kicker !text-white">{t(`${P}.exclusiveKicker`)}</p>
              <p className="mt-2 text-xl font-black leading-snug tracking-tight md:text-2xl">{t(`${P}.exclusiveTitle`)}</p>
              <p className="mt-1.5 text-white/90">{t(`${P}.exclusiveText`)}</p>
            </div>
            <a href="#talk" className="btn btn-outline btn-sm relative shrink-0 self-start !border-white !text-white hover:!bg-white hover:!text-emerald-700 md:self-center">
              {t("common.partnerWithUs")}
            </a>
          </div>
        </div>
      </Section>

      {showSponsors ? (
        <Section tone="paper" labelledBy="sponsors-h">
          <div className="container-x">
            <h2 id="sponsors-h" className="display display-m">{t(`${P}.sponsorsTitle`)}</h2>
            {tiers.map((tier) => {
              const list = sponsors.filter((s) => s.tier === tier);
              if (!list.length) return null;
              return (
                <div key={tier} className="mt-10">
                  <h3 className="kicker">{t(`${P}.tiers.${tier}`)}</h3>
                  <ul className="mt-5 flex flex-wrap gap-4">
                    {list.map((s) => (
                      <li key={s.name} className={cn("relative rounded-2xl border border-ink/10 bg-white", tier === "premium" ? "h-32 w-64" : "h-24 w-48")}>
                        <Image src={s.logo} alt={s.name} fill sizes="256px" className="object-contain p-5" />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Section>
      ) : null}

      {/* contact: how it works in one row, then the form + Ayoub's card */}
      <Section tone={showSponsors ? "white" : "paper"} id="talk" labelledBy="process-h">
        <div className="container-x">
          <h2 id="process-h" className="kicker mb-5">{t(`${P}.processTitle`)}</h2>
          <ol className="mb-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((s, i) => (
              <li key={s} className="flex items-start gap-3 rounded-2xl border border-ink/[0.08] bg-white p-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-500 text-sm font-black text-white tabular" dir="ltr">{i + 1}</span>
                <div className="min-w-0">
                  <p className="font-bold leading-tight">{t(`${P}.process.${s}.title`)}</p>
                  <p className="mt-1 text-sm text-slate">{t(`${P}.process.${s}.text`)}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
            <FormPanel title={t(`${P}.formTitle`)} intro={t(`${P}.formIntro`)}>
              <ScanEventForm kind="partner" schema={await getScanEventForm("partner", locale)} />
            </FormPanel>
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
              <ContactCard locale={locale} title={t(`${P}.contactTitle`)} name={p.name} role={t("contactPage.partnershipsRole")} phone={p.phone} whatsapp={p.whatsapp} email={p.email} />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
