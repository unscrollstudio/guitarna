import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site.config";
import { routing, type Locale } from "@/i18n/routing";

export type PageKey =
  | "home" | "program" | "artists" | "exhibitors" | "exhibit" | "partners" | "register"
  | "visit" | "about" | "contact" | "privacy" | "legal";

const ogLocale: Record<Locale, string> = { en: "en_GB", fr: "fr_FR", ar: "ar_DZ" };

export function absoluteUrl(path: string) {
  return `${siteConfig.siteUrl}${path}`;
}

/** path is locale-less, e.g. "" for home or "/program". */
export async function pageMetadata(locale: Locale, page: PageKey, path: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta" });
  const isHome = page === "home";
  const title = isHome ? t("defaultTitle") : t(`pages.${page}.title`);
  const description = isHome ? t("defaultDescription") : t(`pages.${page}.description`);

  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = absoluteUrl(`/${l}${path}`);
  languages["x-default"] = absoluteUrl(`/${routing.defaultLocale}${path}`);

  return {
    title: isHome ? { absolute: title } : title,
    description,
    alternates: { canonical: absoluteUrl(`/${locale}${path}`), languages },
    openGraph: {
      type: "website",
      siteName: t("siteName"),
      title: isHome ? title : `${title} · GuitarNA Expo 2027`,
      description,
      url: absoluteUrl(`/${locale}${path}`),
      locale: ogLocale[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
