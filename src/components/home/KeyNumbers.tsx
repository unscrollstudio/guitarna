import { getTranslations } from "next-intl/server";
import { event, exhibitors } from "@/content/event";
import { CountUp } from "@/components/ui/CountUp";
import { FretDot } from "@/components/ui/FretDot";

/** Key numbers, separated by fret wires, with fret-inlay dots under the 3rd and 5th "frets". */
export async function KeyNumbers({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "stats" });
  const items: { v: number; label: string; prefix?: string; suffix?: string }[] = [
    { v: event.expectedVisitors, label: t("visitors") },
    { v: event.dates.length, label: t("days") },
    { v: event.masterclassCount, label: t("masterclasses") },
    { v: exhibitors.length, label: t("exhibitors") },
    { v: event.communityFollowers, label: t("followers"), prefix: "+" },
    { v: event.entryPriceDA, label: t("entry"), suffix: " DA" },
  ];
  return (
    <section aria-labelledby="stats-title" className="grain relative bg-forest-900 py-16 md:py-24">
      <h2 id="stats-title" className="sr-only">{t("title")}</h2>
      <div className="container-x">
        <p className="kicker mb-10 flex items-center gap-3">
          <span aria-hidden className="inline-block h-px w-8 bg-current opacity-70" />
          {t("kicker")}
        </p>
        <dl className="grid grid-cols-2 gap-y-4 md:grid-cols-3">
          {items.map((it, i) => (
            <div
              key={i}
              className="relative flex min-w-0 flex-col-reverse gap-3 border-s-2 border-white/12 px-4 pb-10 pt-2 sm:px-6 md:px-8 xl:px-10"
              style={{ borderInlineStartColor: "rgb(255 255 255 / 0.14)" }}
            >
              <dt className="text-sm font-medium text-mist">{it.label}</dt>
              <dd className="text-[clamp(2.1rem,6.2vw,5.25rem)] font-black leading-none tracking-[-0.04em] text-white">
                <CountUp value={it.v} locale={locale} prefix={it.prefix} suffix={it.suffix} />
              </dd>
              {i === 2 || i === 4 ? (
                <span className="absolute bottom-2 start-1/2 text-emerald-500 rtl:translate-x-1/2 ltr:-translate-x-1/2">
                  <FretDot />
                </span>
              ) : null}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
