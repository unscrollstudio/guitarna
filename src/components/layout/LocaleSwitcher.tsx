"use client";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/cn";

export function LocaleSwitcher({ className, large = false }: { className?: string; large?: boolean }) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("nav");
  return (
    <nav aria-label={t("language")} className={className}>
      <ul className="flex items-center gap-1">
        {routing.locales.map((l) => {
          const active = l === locale;
          return (
            <li key={l}>
              <Link
                href={pathname}
                locale={l}
                hrefLang={l}
                lang={l}
                aria-current={active ? "true" : undefined}
                aria-label={t(`languages.${l}`)}
                className={cn(
                  "inline-flex items-center justify-center rounded-full font-semibold transition-colors",
                  large ? "h-12 min-w-12 px-4 text-base" : "h-9 min-w-9 px-2.5 text-xs tracking-[0.08em]",
                  active ? "bg-white/10 text-white" : "text-mist hover:text-white",
                )}
              >
                {l === "ar" ? "ع" : l.toUpperCase()}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
