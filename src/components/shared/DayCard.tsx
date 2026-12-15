import { getTranslations } from "next-intl/server";
import type { Day } from "@/content/event";
import { formatRange, slotLabel } from "@/lib/format";
import { FretDot } from "@/components/ui/FretDot";

/** DimaJazz-style day card: big numeral, weekday, hours, headline sessions. */
export async function DayCard({ day, locale, headlinesOnly = true }: { day: Day; locale: string; headlinesOnly?: boolean }) {
  const t = await getTranslations({ locale });
  const sessions = headlinesOnly ? day.sessions.filter((s) => !s.types.includes("exhibition") || day.id === "d07") : day.sessions;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-forest-700 bg-forest-800 p-6 transition-colors duration-300 hover:border-emerald-500/50 md:p-8">
      <div aria-hidden className="zellige pointer-events-none absolute -end-10 -top-10 size-56 rounded-full opacity-[0.18] [mask-image:radial-gradient(closest-side,black,transparent)]" />
      <header className="relative flex items-end justify-between gap-4 border-b border-forest-700 pb-6">
        <div>
          <p className="kicker">{t(`days.${day.id}.label`)}</p>
          <p className="mt-3 text-xl font-bold">{t(`days.${day.id}.weekday`)}</p>
          <p className="text-sm text-mist">{t(`days.${day.id}.date`)}</p>
        </div>
        <p aria-hidden className="tabular text-[clamp(4.5rem,9vw,7rem)] font-black leading-[0.8] tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_rgb(76_195_138/0.85)] transition-colors duration-500 group-hover:text-emerald-500 group-hover:[-webkit-text-stroke-color:transparent]">
          {day.numeral}
        </p>
      </header>
      <p className="relative mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white">
        <span className="tabular" dir="ltr">{formatRange(day.opens, day.closes, locale)}</span>
      </p>
      <ul className="relative mt-5 flex flex-1 flex-col gap-4">
        {sessions.map((s) => (
          <li key={s.id} className="flex gap-3">
            <FretDot className="mt-2 text-emerald-300" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-300 rtl:tracking-normal">
                {slotLabel(s.slot, locale, { day: t("dayparts.day"), evening: t("dayparts.evening") })}
              </p>
              <p className="mt-0.5 leading-snug text-white">{t(`sessions.${s.id}`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
