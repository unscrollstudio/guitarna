"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { venue } from "@/content/event";
import { PinIcon } from "@/components/ui/icons";

/** Map loads only after a click (privacy + performance). Styled zellige placeholder until then. */
export function MapEmbed() {
  const t = useTranslations("venue");
  const [load, setLoad] = useState(false);
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] border border-mint-200 bg-mint-100 shadow-[var(--shadow-card)] lg:aspect-auto lg:h-full lg:min-h-[28rem]">
      {load ? (
        <iframe
          title={t("mapTitle")}
          src={venue.embedUrl}
          className="absolute inset-0 size-full border-0 [filter:grayscale(0.35)_contrast(1.05)]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <>
          <div aria-hidden className="zellige absolute inset-0 opacity-[0.09]" />
          <div aria-hidden className="spotlight start-1/2 top-1/2 size-80 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2" />
          <div className="relative flex size-full flex-col items-center justify-center gap-5 p-8 text-center">
            <span className="grid size-16 place-items-center rounded-full border border-emerald-500/40 bg-white text-emerald-700 shadow-[var(--shadow-card)]">
              <PinIcon size={28} />
            </span>
            <button type="button" className="btn btn-outline" onClick={() => setLoad(true)}>
              {t("loadMap")}
            </button>
            <p className="max-w-xs text-sm text-slate">{t("mapNote")}</p>
          </div>
        </>
      )}
    </div>
  );
}
