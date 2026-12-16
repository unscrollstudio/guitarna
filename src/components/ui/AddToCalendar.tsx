"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { calendarLocation, googleCalendarUrl, icsContent } from "@/lib/calendar";
import { siteConfig } from "@/config/site.config";
import { CalendarIcon } from "./icons";
import { cn } from "@/lib/cn";

/** "Add to calendar": Google Calendar link + .ics download, in a small disclosure menu. */
export function AddToCalendar({ className }: { className?: string }) {
  const t = useTranslations("calendar");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const downloadIcs = () => {
    const blob = new Blob([icsContent(t("eventTitle"), t("eventDetails"), calendarLocation, `${siteConfig.siteUrl}/${locale}`)], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "guitarna-expo-2027.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setOpen(false);
  };

  const itemCls = "flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-start text-sm font-medium hover:bg-mint-100";

  return (
    <div ref={wrap} className={cn("relative inline-block", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline"
      >
        <CalendarIcon size={18} />
        {t("add")}
      </button>
      {open ? (
        <div
          id={id}
          className="absolute start-0 top-full z-30 mt-2 w-60 rounded-xl border border-ink/10 bg-white p-1.5 text-ink shadow-[0_18px_40px_-20px_rgb(10_18_14/0.35)]"
        >
          <a
            className={itemCls}
            href={googleCalendarUrl(t("eventTitle"), t("eventDetails"), calendarLocation)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            {t("google")}
          </a>
          <button type="button" className={itemCls} onClick={downloadIcs}>
            {t("ics")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
