import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site.config";
import { channels, event, inKindRows, matrixRows, packs, processSteps, socialAudience, sponsors, type PackId } from "@/content/event";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";
import { PageHero } from "@/components/shared/PageHero";
import { FormPanel } from "@/components/shared/FormPanel";
import { ContactCard } from "@/components/shared/ContactCard";
import { Section, SectionHead } from "@/components/ui/Section";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SponsorForm } from "@/components/forms/SponsorForm";
import { CheckIcon, FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "partners", "/partners");
}

const channelNo: Record<(typeof channels)[number], string> = { signage: "01", video: "02", web: "03", press: "04" };
/** Audience bar segments: charter greens + ink, distinguishable on mint. */
const audienceTone = ["bg-emerald-500", "bg-emerald-700", "bg-ink"];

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
  const total = audience.reduce((s, a) => s + a.n, 0);
  const tiers: PackId[] = ["premium", "official", "associate"];
  const showSponsors = siteConfig.features.showSponsors && sponsors.length > 0;

  return (
    <>
      <PageHero kicker={t(`${P}.kicker`)} titleA={t(`${P}.titleA`)} titleB={t(`${P}.titleB`)} intro={t(`${P}.intro`)}>
        <div className="mt-9 flex flex-wrap gap-4">
          <a href="#talk" className="btn btn-primary">{t("common.partnerWithUs")}</a>
        </div>
      </PageHero>

      {/* channels + audience */}
      <Section tone="white" labelledBy="channels-h">
        <div className="container-x">
          <SectionHead kicker="360°">
            <DisplayTitle as="h2" id="channels-h" className="display-l" parts={[{ text: t(`${P}.channelsTitle`), bold: true }]} />
          </SectionHead>
          <div className="grid gap-4 md:grid-cols-2">
            {channels.map((c) => (
              <article key={c} className="card p-6 md:p-8">
                <div className="flex items-baseline gap-4">
                  <span className="tabular text-sm font-bold text-emerald-700" dir="ltr">{channelNo[c]}</span>
                  <h3 className="text-xl font-black tracking-tight md:text-2xl">{t(`${P}.channels.${c}.title`)}</h3>
                </div>
                <ul className="mt-5 grid gap-2.5">
                  {(t.raw(`${P}.channels.${c}.items`) as string[]).map((it) => (
                    <li key={it} className="flex items-start gap-3 text-slate">
                      <CheckIcon size={16} className="mt-1 shrink-0 text-emerald-700" />
                      {it}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-mint-200 bg-mint-100 p-6 md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="kicker">{t(`${P}.audience`)}</p>
                <p className="mt-2 text-slate">{t(`${P}.audienceTotal`)}</p>
              </div>
              <p className="tabular text-4xl font-black tracking-tight md:text-5xl" dir="ltr">+{formatNumber(event.communityFollowers, locale)}</p>
            </div>
            <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-mint-200" aria-hidden>
              {audience.map((a, i) => (
                <span key={a.id} style={{ width: `${(a.n / total) * 100}%` }} className={cn(audienceTone[i], i > 0 && "border-s-2 border-mint-100")} />
              ))}
            </div>
            <ul className="mt-5 grid gap-3 sm:grid-cols-3">
              {audience.map((a, i) => (
                <li key={a.id} className="flex items-center gap-3">
                  <span aria-hidden className={cn("size-2.5 rounded-full", audienceTone[i])} />
                  <a.Icon size={18} className="text-slate" />
                  <span className="font-semibold">{a.label}</span>
                  <span className="tabular ms-auto font-bold sm:ms-0" dir="ltr">{formatNumber(a.n, locale)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* packs */}
      <Section tone="paper" labelledBy="packs-h">
        <div className="container-x">
          <SectionHead kicker={t(`${P}.kicker`)}>
            <DisplayTitle as="h2" id="packs-h" className="display-l" parts={[{ text: t(`${P}.packsTitle`), bold: true }]} />
            <p className="lede mt-5 max-w-2xl">{t(`${P}.packsIntro`)}</p>
          </SectionHead>
          <div className="grid gap-5 lg:grid-cols-3">
            {packs.map((pk) => (
              <article
                key={pk.id}
                className={cn(
                  "card relative flex flex-col !rounded-[1.75rem] p-7 md:p-8",
                  // Premium: 2px emerald border + mint wash + "Recommended" ticket label.
                  pk.highlighted && "!border-2 !border-emerald-500 !bg-mint-100 shadow-[0_30px_60px_-30px_rgb(0_107_54/0.45)] lg:-my-4 lg:py-12",
                )}
              >
                {pk.highlighted ? (
                  <span className="ticket-label absolute -top-3.5 start-7">{t(`${P}.recommended`)}</span>
                ) : null}
                <span aria-hidden className={cn("text-[5rem] font-black leading-none tracking-[-0.05em]", pk.highlighted ? "text-emerald-500" : "text-emerald-500/25")} dir="ltr">{pk.number}</span>
                <p className="mt-4 text-sm font-bold text-emerald-700">{t(`${P}.packs.${pk.id}.label`)}</p>
                <h3 className="mt-2 text-2xl font-black tracking-tight">{t(`${P}.packs.${pk.id}.name`)}</h3>
                <p className="mt-4 text-slate">{t(`${P}.packs.${pk.id}.focus`)}</p>
                <a href="#talk" className={cn("btn btn-sm mt-auto self-start", pk.highlighted ? "btn-primary" : "btn-outline")} style={{ marginTop: "2rem" }}>
                  {t("common.partnerWithUs")}
                </a>
              </article>
            ))}
          </div>

          {/* matrix */}
          <h3 className="mt-20 text-2xl font-black tracking-tight md:text-3xl">{t(`${P}.matrixTitle`)}</h3>
          <div className="mt-8 hidden overflow-hidden rounded-[1.5rem] border border-ink/10 bg-white shadow-[var(--shadow-card)] md:block">
            <table className="w-full border-collapse text-start text-sm">
              <caption className="sr-only">{t(`${P}.matrixCaption`)}</caption>
              <thead>
                <tr className="bg-mint-100 text-ink">
                  <th scope="col" className="w-[16%] p-5 text-start font-semibold text-slate">{t(`${P}.benefit`)}</th>
                  {packs.map((pk) => (
                    <th key={pk.id} scope="col" className={cn("p-5 text-start", pk.highlighted && "bg-emerald-700 text-white")}>
                      <span className={cn("block text-xs font-semibold", pk.highlighted ? "text-white" : "text-slate")}>{t(`${P}.packs.${pk.id}.label`)}</span>
                      <span className="mt-1 block text-base font-black">{t(`${P}.packs.${pk.id}.name`)}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrixRows.map((r) => (
                  <tr key={r} className="border-t border-ink/10 align-top even:bg-paper">
                    <th scope="row" className="p-5 text-start font-bold">{t(`${P}.matrix.${r}.label`)}</th>
                    {packs.map((pk) => (
                      <td key={pk.id} className={cn("p-5 text-slate", pk.highlighted && "bg-emerald-500/[0.06] text-ink")}>{t(`${P}.matrix.${r}.${pk.id}`)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8 grid gap-4 md:hidden">
            {packs.map((pk) => (
              <section key={pk.id} aria-label={t(`${P}.packs.${pk.id}.name`)} className={cn("overflow-hidden rounded-[1.25rem] border bg-white shadow-[var(--shadow-card)]", pk.highlighted ? "border-2 border-emerald-500" : "border-ink/10")}>
                <header className={cn("p-5", pk.highlighted ? "bg-emerald-700 text-white" : "bg-mint-100 text-ink")}>
                  <p className={cn("text-xs font-semibold", pk.highlighted ? "text-white" : "text-slate")}>{t(`${P}.packs.${pk.id}.label`)}</p>
                  <p className="mt-1 font-black">{t(`${P}.packs.${pk.id}.name`)}</p>
                </header>
                <dl className="divide-y divide-ink/10">
                  {matrixRows.map((r) => (
                    <div key={r} className="p-4 even:bg-paper">
                      <dt className="text-xs font-bold uppercase tracking-[0.08em] text-emerald-700 rtl:tracking-normal">{t(`${P}.matrix.${r}.label`)}</dt>
                      <dd className="mt-1 text-sm text-slate">{t(`${P}.matrix.${r}.${pk.id}`)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>

          {/* exclusive */}
          <div className="relative mt-16 overflow-hidden rounded-[1.75rem] bg-emerald-700 p-8 text-white md:p-12">
            <div aria-hidden className="zellige zellige-white absolute inset-0 opacity-[0.12]" />
            <div className="relative max-w-3xl">
              <p className="kicker !text-white">{t(`${P}.exclusiveKicker`)}</p>
              <h3 className="mt-4 text-[clamp(1.75rem,4vw,3rem)] font-black leading-[1.05] tracking-tight">{t(`${P}.exclusiveTitle`)}</h3>
              <p className="mt-4 text-lg text-white">{t(`${P}.exclusiveText`)}</p>
            </div>
          </div>
        </div>
      </Section>

      {/* in-kind */}
      <Section tone="white" labelledBy="inkind-h">
        <div className="container-x">
          <SectionHead kicker={t(`${P}.kicker`)}>
            <DisplayTitle as="h2" id="inkind-h" className="display-l" parts={[{ text: t(`${P}.inKindTitle`), bold: true }]} />
            <p className="lede mt-5 max-w-2xl">{t(`${P}.inKindIntro`)}</p>
          </SectionHead>
          <div className="overflow-hidden rounded-[1.5rem] border border-ink/10 bg-white shadow-[var(--shadow-card)]">
            <table className="w-full border-collapse text-sm">
              <thead className="hidden bg-mint-100 md:table-header-group">
                <tr>
                  {(["partner", "contribution", "credit"] as const).map((h) => (
                    <th key={h} scope="col" className={cn("p-5 text-start font-semibold text-slate", h === "partner" ? "w-[22%]" : "w-[39%]")}>{t(`${P}.inKindHead.${h}`)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {inKindRows.map((r) => (
                  <tr key={r} className="grid border-t border-ink/10 first:border-t-0 even:bg-paper md:table-row md:first:border-t">
                    <th scope="row" className="px-5 pt-5 text-start text-base font-black md:p-5">{t(`${P}.inKind.${r}.partner`)}</th>
                    <td className="px-5 pt-2 text-slate md:p-5">
                      <span className="block text-xs font-bold text-emerald-700 md:hidden">{t(`${P}.inKindHead.contribution`)}</span>
                      {t(`${P}.inKind.${r}.contribution`)}
                    </td>
                    <td className="px-5 pb-5 pt-2 md:p-5">
                      <span className="block text-xs font-bold text-emerald-700 md:hidden">{t(`${P}.inKindHead.credit`)}</span>
                      {t(`${P}.inKind.${r}.credit`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {(t.raw(`${P}.inKindHow`) as { title: string; text: string }[]).map((h) => (
              <li key={h.title} className="card p-6">
                <p className="font-black">{h.title}</p>
                <p className="mt-2 text-slate">{h.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* process */}
      <Section tone="paper" labelledBy="process-h">
        <div className="container-x">
          <SectionHead kicker={t(`${P}.kicker`)}>
            <DisplayTitle as="h2" id="process-h" className="display-l" parts={[{ text: t(`${P}.processTitle`), bold: true }]} />
          </SectionHead>
          <ol className="grid gap-8 md:grid-cols-4 md:gap-6">
            {processSteps.map((s, i) => (
              <li key={s} className="relative">
                <div className="flex items-center gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-emerald-500 bg-white font-black tabular" dir="ltr">{i + 1}</span>
                  {i < processSteps.length - 1 ? <span aria-hidden className="hidden h-px flex-1 bg-gradient-to-r from-emerald-500 to-transparent md:block rtl:bg-gradient-to-l" /> : null}
                </div>
                <h3 className="mt-5 text-xl font-black">{t(`${P}.process.${s}.title`)}</h3>
                <p className="mt-2 text-slate">{t(`${P}.process.${s}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {showSponsors ? (
        <Section tone="white" labelledBy="sponsors-h">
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

      <Section tone={showSponsors ? "paper" : "white"} id="talk">
        <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
          <FormPanel title={t(`${P}.formTitle`)} intro={t(`${P}.formIntro`)}>
            <SponsorForm />
          </FormPanel>
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
            <ContactCard locale={locale} title={t(`${P}.contactTitle`)} name={p.name} role={t("contactPage.partnershipsRole")} phone={p.phone} whatsapp={p.whatsapp} email={p.email} />
          </div>
        </div>
      </Section>
    </>
  );
}
