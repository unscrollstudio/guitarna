"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { event } from "@/content/event";
import { cn } from "@/lib/cn";

type State =
  | { kind: "pending" }
  | { kind: "upcoming"; d: number; h: number; m: number; s: number }
  | { kind: "live"; day: number }
  | { kind: "over" };

const START = Date.parse(event.start); // 2027-01-07T16:00:00+01:00
const END = Date.parse(event.end); // 2027-01-09T21:30:00+01:00
const algiersDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Algiers", year: "numeric", month: "2-digit", day: "2-digit" });

function compute(now: number): State {
  if (now < START) {
    let s = Math.floor((START - now) / 1000);
    const d = Math.floor(s / 86400);
    s -= d * 86400;
    const h = Math.floor(s / 3600);
    s -= h * 3600;
    const m = Math.floor(s / 60);
    return { kind: "upcoming", d, h, m, s: s - m * 60 };
  }
  if (now <= END) {
    const today = algiersDate.format(new Date(now));
    const idx = event.dates.findIndex((d) => d === today);
    return { kind: "live", day: idx >= 0 ? idx + 1 : 1 };
  }
  return { kind: "over" };
}

/** Live countdown to 07 Jan 2027 16:00 (Algiers), then "Live now: Day X", then "Thank you". */
export function Countdown({ className }: { className?: string }) {
  const t = useTranslations("hero.countdown");
  const [state, setState] = useState<State>({ kind: "pending" });

  useEffect(() => {
    const update = () => setState(compute(Date.now()));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (state.kind === "live") {
    return (
      <div data-testid="countdown" className={cn("flex items-center gap-4", className)} role="status">
        <span className="live-dot inline-block size-3 rounded-full bg-crimson-500" aria-hidden />
        <div>
          <p className="text-2xl font-black uppercase tracking-tight">{t("live", { day: state.day })}</p>
          <p className="text-sm text-slate">{t("liveSub")}</p>
        </div>
      </div>
    );
  }
  if (state.kind === "over") {
    return (
      <div data-testid="countdown" className={className} role="status">
        <p className="text-2xl font-black uppercase tracking-tight">{t("over")}</p>
        <p className="text-sm text-slate">{t("overSub")}</p>
      </div>
    );
  }

  const units =
    state.kind === "upcoming"
      ? [
          [state.d, t("days")],
          [state.h, t("hours")],
          [state.m, t("minutes")],
          [state.s, t("seconds")],
        ]
      : [
          [null, t("days")],
          [null, t("hours")],
          [null, t("minutes")],
          [null, t("seconds")],
        ];

  return (
    <div data-testid="countdown" className={className}>
      <p className="kicker mb-3">{t("label")}</p>
      <div className="flex items-stretch">
        {units.map(([v, label], i) => (
          <div key={i} className={cn("flex flex-col pe-4 sm:pe-6", i > 0 && "border-s border-ink/15 ps-4 sm:ps-6")}>
            <span className="tabular text-[clamp(1.9rem,3.4vw,2.75rem)] font-black leading-none tracking-tight text-ink" aria-hidden={v === null}>
              {v === null ? "--" : String(v).padStart(2, "0")}
            </span>
            <span className="mt-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate">{label as string}</span>
          </div>
        ))}
      </div>
      {state.kind === "upcoming" ? (
        <p className="sr-only">
          {`${state.d} ${t("days")}, ${state.h} ${t("hours")}, ${state.m} ${t("minutes")}`}
        </p>
      ) : null}
    </div>
  );
}
