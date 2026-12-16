"use client";
import { Fragment } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/cn";

/**
 * Language switcher. Keeps the current route (href={pathname} + locale).
 * - "default": desktop pills (lg and up).
 * - "compact": mobile bar text style `EN · FR · ع`, 40×40 tap targets, emerald underline on the active one. Ink / slate on the light bar.
 */
export function LocaleSwitcher({ className, variant = "default" }: { className?: string; variant?: "default" | "compact" }) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("nav");
  const compact = variant === "compact";

  return (
    <nav aria-label={t("language")} className={className}>
      <ul className={cn("flex items-center", compact ? "gap-0" : "gap-1")}>
        {routing.locales.map((l, i) => {
          const active = l === locale;
          return (
            <Fragment key={l}>
              {compact && i > 0 ? (
                <li aria-hidden className="select-none text-[0.6rem] leading-none text-slate">
                  ·
                </li>
              ) : null}
              <li>
                <Link
                  href={pathname}
                  locale={l}
                  hrefLang={l}
                  lang={l}
                  aria-current={active ? "true" : undefined}
                  aria-label={t(`languages.${l}`)}
                  className={cn(
                    "inline-flex items-center justify-center font-semibold transition-colors",
                    compact
                      ? "relative size-10 text-[0.8rem] tracking-[0.04em]"
                      : "h-9 min-w-9 rounded-full px-2.5 text-xs tracking-[0.08em]",
                    compact
                      ? active
                        ? "text-ink"
                        : "text-slate hover:text-ink"
                      : active
                        ? "bg-ink/[0.07] text-ink"
                        : "text-slate hover:text-ink",
                  )}
                >
                  <span className={cn(l === "ar" && compact && "text-[0.95rem] leading-none")}>{l === "ar" ? "ع" : l.toUpperCase()}</span>
                  {compact && active ? (
                    <span aria-hidden className="absolute inset-x-3 bottom-[0.55rem] h-0.5 rounded-full bg-emerald-500" />
                  ) : null}
                </Link>
              </li>
            </Fragment>
          );
        })}
      </ul>
    </nav>
  );
}
