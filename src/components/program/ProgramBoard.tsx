"use client";
import { useRef, useState, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { days as staticDays, artistById, artistCredit, type Day, type SessionType } from "@/content/event";
import { formatRange, slotLabel } from "@/lib/format";
import { cn } from "@/lib/cn";
import { SessionTypeTag, typeDot } from "./SessionTypeTag";

const TYPES: SessionType[] = ["exhibition", "masterclass", "showcase", "ceremony"];

/** Desktop: three columns side by side. Mobile: tabs (roving tabindex, arrow keys). */
export function ProgramBoard({ days = staticDays }: { days?: Day[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const dp = { day: t("dayparts.day"), evening: t("dayparts.evening") };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const rtl = document.documentElement.dir === "rtl";
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    let i = active;
    if (e.key === next) i = (active + 1) % days.length;
    else if (e.key === prev) i = (active - 1 + days.length) % days.length;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = days.length - 1;
    else return;
    e.preventDefault();
    setActive(i);
    tabs.current[i]?.focus();
  };

  return (
    <div>
      {/* Legend */}
      <div className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <p className="kicker">{t("programPage.legend")}</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {TYPES.map((ty) => (
            <li key={ty} className="inline-flex items-center gap-2 text-sm font-semibold">
              <span aria-hidden className={cn("inline-block size-2.5 rounded-full", typeDot[ty])} />
              {t(`sessionTypes.${ty}`)}
            </li>
          ))}
        </ul>
      </div>

      {/* Tabs (mobile/tablet) */}
      <div role="tablist" aria-label={t("programPage.dayTabs")} className="mb-8 grid grid-cols-3 gap-2 lg:hidden" onKeyDown={onKey}>
        {days.map((d, i) => (
          <button
            key={d.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`tab-${d.id}`}
            aria-selected={active === i}
            aria-controls={`panel-${d.id}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={cn(
              "flex flex-col items-center rounded-2xl border px-2 py-3 transition-colors",
              active === i ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-ink",
            )}
          >
            <span className="tabular text-4xl font-black leading-none tracking-[-0.04em]">{d.numeral}</span>
            <span className="mt-1 text-xs font-semibold">{t(`days.${d.id}.short`)}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {days.map((d, i) => (
          <section
            key={d.id}
            id={`panel-${d.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${d.id}`}
            className={cn("rounded-[1.5rem] border border-ink/10 bg-white p-6 shadow-[0_20px_40px_-30px_rgb(10_18_14/0.35)] md:p-8", active === i ? "block" : "hidden lg:block")}
          >
            <header className="flex items-end justify-between gap-4 border-b border-ink/10 pb-6">
              <div>
                <h2 className="text-2xl font-black tracking-tight">{t(`days.${d.id}.weekday`)}</h2>
                <p className="text-slate">{t(`days.${d.id}.date`)}</p>
                <p className="tabular mt-3 inline-flex rounded-full bg-paper px-3 py-1 text-sm font-bold" dir="ltr">
                  {formatRange(d.opens, d.closes, locale)}
                </p>
              </div>
              <span aria-hidden className="tabular text-[clamp(4.5rem,8vw,6.5rem)] font-black leading-[0.8] tracking-[-0.05em] text-emerald-500">
                {d.numeral}
              </span>
            </header>
            <ol className="divide-y divide-ink/10">
              {d.sessions.map((s) => (
                <li key={s.id} className="grid gap-2 py-5 sm:grid-cols-[7.5rem_1fr] sm:gap-5">
                  <p className="tabular pt-0.5 text-sm font-bold text-emerald-700" dir={s.slot.kind === "range" ? "ltr" : undefined}>
                    <span className={s.slot.kind === "range" ? "inline-block" : undefined}>{slotLabel(s.slot, locale, dp)}</span>
                  </p>
                  <div>
                    <p className="text-[1.05rem] font-semibold leading-snug">{s.label ?? t(`sessions.${s.id}`)}</p>
                    {s.artistIds.length || s.credit ? (
                      <p className="mt-1.5 text-sm text-slate">
                        {t("programPage.with")} {s.credit ?? s.artistIds.map((a) => artistCredit(artistById[a])).join(" · ")}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {s.types.map((ty) => (
                        <SessionTypeTag key={ty} type={ty} label={t(`sessionTypes.${ty}`)} />
                      ))}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
