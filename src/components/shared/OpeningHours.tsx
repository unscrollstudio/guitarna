import { getTranslations } from "next-intl/server";
import { days } from "@/content/event";
import { formatRange } from "@/lib/format";

export async function OpeningHours({ locale }: { locale: string }) {
  const t = await getTranslations({ locale });
  return (
    <dl className="divide-y divide-ink/10">
      {days.map((d) => (
        <div key={d.id} className="flex items-baseline justify-between gap-4 py-3.5">
          <dt>
            <span className="font-bold">{t(`days.${d.id}.weekday`)}</span>{" "}
            <span className="text-slate">{t(`days.${d.id}.date`)}</span>
          </dt>
          <dd className="tabular shrink-0 whitespace-nowrap font-semibold" dir="ltr">{formatRange(d.opens, d.closes, locale)}</dd>
        </div>
      ))}
    </dl>
  );
}
