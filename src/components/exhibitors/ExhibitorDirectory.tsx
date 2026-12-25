"use client";
import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { exhibitors, exhibitorCategories, type ExhibitorCategory, type LogoSurface } from "@/content/event";
import { ExternalIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const surface: Record<LogoSurface, string> = { black: "bg-black", white: "bg-white", cream: "bg-[#f1e7d3]", forest: "bg-forest-900" };

export function ExhibitorDirectory() {
  const t = useTranslations();
  const [filter, setFilter] = useState<ExhibitorCategory | "all">("all");
  const list = filter === "all" ? exhibitors : exhibitors.filter((e) => e.categories.includes(filter));
  const chips: (ExhibitorCategory | "all")[] = ["all", ...exhibitorCategories];

  return (
    <div>
      <div role="group" aria-label={t("exhibitorsPage.filterLabel")} className="mb-8 flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              filter === c ? "border-emerald-500 bg-emerald-500 text-white" : "border-mint-200 bg-mint-100 text-ink hover:border-emerald-500",
            )}
          >
            {t(`exhibitorsPage.filters.${c}`)}
          </button>
        ))}
      </div>
      <p className="mb-6 text-sm text-slate" aria-live="polite">{t("exhibitorsPage.count", { count: list.length })}</p>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((ex) => (
          <li key={ex.id}>
            <article className="card card-hover flex h-full items-center gap-5 p-5">
              <div className="shrink-0 rounded-xl border border-ink/[0.08] bg-white p-1.5">
                <div className={cn("relative size-20 overflow-hidden rounded-lg", surface[ex.logoSurface])}>
                  {ex.logo ? (
                      <Image src={ex.logo} alt={`${ex.name} logo`} fill sizes="80px" className="object-contain p-1.5" />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center p-1 text-center text-sm font-black uppercase leading-tight tracking-tight text-ink" dir="ltr">{ex.name}</span>
                    )}
                </div>
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-bold">{ex.name}</h3>
                <p className="mt-1 text-sm text-slate">{t(`roles.${ex.id}`)}</p>
                <p className="mt-2 flex flex-wrap gap-1.5">
                  {ex.categories.map((c) => (
                    <span key={c} className="rounded-full bg-mint-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {t(`exhibitorsPage.filters.${c}`)}
                    </span>
                  ))}
                </p>
                {ex.url ? (
                  <a href={ex.url} target="_blank" rel="noopener noreferrer" className="link-arrow mt-3 text-sm">
                    {ex.url.replace(/^https?:\/\//, "")} <ExternalIcon size={14} />
                    <span className="sr-only">{t("common.opensNewTab")}</span>
                  </a>
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
