import { getTranslations } from "next-intl/server";
import type { Day } from "@/content/event";
import { formatRange, slotLabel } from "@/lib/format";
import { FretDot } from "@/components/ui/FretDot";

/** DimaJazz-style day card: big numeral, weekday, hours, headline sessions. */
export async function DayCard({ day, locale, headlinesOnly = true }: { day: Day; locale: string; headlinesOnly?: boolean }) {
  const t = await getTranslations({ locale });
  const sessions = headlinesOnly
    ? day.sessions.filter((s) => day.id === "d07" || !s.types.includes("exhibition") || s.types.includes("masterclass"))
    : day.sessions;
  return (
    <article className="card card-hover group relative flex h-full flex-col overflow-hidden !rounded-[1.5rem] p-6 md:p-8">
      <div aria-hidden className="zellige pointer-events-none absolute -end-10 -top-10 size-56 rounded-full opacity-[0.09] [mask-image:radial-gradient(closest-side,black,transparent)]" />
      <header className="relative flex items-end justify-between gap-4 border-b border-ink/[0.08] pb-6">
        <div>
          <p className="kicker">{t(`days.${day.id}.label`)}</p>
          <p className="mt-3 text-xl font-bold">{t(`days.${day.id}.weekday`)}</p>
          <p className="text-sm text-slate">{t(`days.${day.id}.date`)}</p>
        </div>
        <p aria-hidden className="tabular text-[clamp(4.5rem,9vw,7rem)] font-black leading-[0.8] tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_rgb(0_135_68/0.85)] transition-colors duration-500 group-hover:text-emerald-500 group-hover:[-webkit-text-stroke-color:transparent]">
          {day.numeral}
        </p>
      </header>
      <p className="relative mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ink">
        <span className="tabular" dir="ltr">{formatRange(day.opens, day.closes, locale)}</span>
      </p>
      <ul className="relative mt-5 flex flex-1 flex-col gap-4">
        {sessions.map((s) => (
          <li key={s.id} className="flex gap-3">
            <FretDot className="mt-2 text-emerald-500" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700 rtl:tracking-normal" dir={s.slot.kind === "daypart" ? undefined : "ltr"}>
                {slotLabel(s.slot, locale, { day: t("dayparts.day"), evening: t("dayparts.evening") })}
              </p>
              <p className="mt-0.5 leading-snug text-ink">{t(`sessions.${s.id}`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
