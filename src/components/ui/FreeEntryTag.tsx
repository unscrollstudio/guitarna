import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

/** "Free entry" badge drawn as a shop price tag on its cord: 0 DA. */
export function FreeEntryTag({ className }: { className?: string }) {
  const t = useTranslations("common");
  return (
    <span className={cn("price-tag", className)}>
      <svg aria-hidden className="price-tag__cord" viewBox="0 0 44 30" fill="none">
        <path d="M1 5c8-5 17-5 24 1 5 4 8 9 15 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className="price-tag__body">
        <span className="price-tag__amount">
          0<span className="price-tag__cur">{t("tagCurrency")}</span>
        </span>
        <span className="price-tag__text">
          <span className="price-tag__title">{t("tagTitle")}</span>
          <span className="price-tag__sub">{t("tagSub")}</span>
        </span>
      </span>
    </span>
  );
}
