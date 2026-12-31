import type { ComponentType, SVGProps } from "react";
import { getTranslations } from "next-intl/server";
import { event } from "@/content/event";
import { getExhibitors } from "@/lib/scanevent-companies";
import { CountUp } from "@/components/ui/CountUp";
import { CrowdIcon, EditionIcon, GuitarStandIcon } from "@/components/ui/icons";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

/**
 * Key numbers, ECSEL-style: three white cards, each with an emerald gradient icon tile,
 * a big number and a label, centred. Our touch: one thin guitar string runs behind the cards
 * (ink 10%, the middle segment emerald); hovering a card lifts it and plucks its segment once.
 *
 * Mobile: the cards stack (16px gap) rather than scroll sideways, so all three figures are
 * visible without a hidden swipe; the string only shows once the cards sit in a row (md+).
 */
export async function KeyNumbers({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "stats" });
  const exhibitors = await getExhibitors(locale);
  const ordinal = t("editionSuffix"); // "nd" (en), "e" (fr), "" (ar: plain "2")
  const items: { v: number; label: string; Icon: Icon; plus?: boolean; ordinal?: string }[] = [
    { v: event.expectedVisitors, label: t("visitors"), Icon: CrowdIcon, plus: true },
    { v: exhibitors.length, label: t("exhibitors"), Icon: GuitarStandIcon },
    { v: event.editionNumber, label: t("edition"), Icon: EditionIcon, ordinal },
  ];

  return (
    <section aria-labelledby="stats-title" className="on-paper grain relative overflow-hidden py-16 md:py-24">
      <div aria-hidden className="zellige pointer-events-none absolute inset-0 opacity-[0.07]" />
      <h2 id="stats-title" className="sr-only">{t("title")}</h2>
      <div className="container-x relative">
        <p className="kicker mb-10 flex items-center gap-3">
          <span aria-hidden className="inline-block h-px w-8 bg-current opacity-70" />
          {t("kicker")}
        </p>

        <div className="stats relative">
          {/* The string: one segment per card, extending across the gaps and out to the page edges. */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[calc(3rem+34px)] hidden grid-cols-3 gap-6 md:grid">
            {items.map((_, i) => (
              <span
                key={i}
                className={`stat-seg stat-seg-${i + 1} ${i === 1 ? "bg-emerald-500/60" : "bg-ink/10"}`}
                style={{
                  marginInlineStart: i === 0 ? "calc(var(--gutter) * -1)" : "-0.75rem",
                  marginInlineEnd: i === items.length - 1 ? "calc(var(--gutter) * -1)" : "-0.75rem",
                }}
              />
            ))}
          </div>

          <dl className="relative grid gap-4 md:grid-cols-3 md:gap-6">
            {items.map(({ v, label, Icon, plus, ordinal: ord }, i) => (
              // dt first in the DOM (label), shown under the number via flex-col-reverse.
              <div key={i} className="stat-card card card-hover relative flex flex-col-reverse items-center gap-3 !rounded-3xl px-6 py-10 text-center md:py-12">
                <dt className="text-base font-medium text-slate">{label}</dt>
                <dd className="flex flex-col items-center">
                  <span aria-hidden className="stat-tile mb-6 grid size-[68px] place-items-center rounded-2xl text-white">
                    <Icon size={32} />
                  </span>
                  <span className="stat-number">
                    <CountUp value={v} locale={locale} suffix={plus ? "+" : ""} />
                    {ord ? <sup className="stat-ord">{ord}</sup> : null}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
