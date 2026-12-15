import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { siteConfig } from "@/config/site.config";

const paths = ["", "/program", "/exhibitors", "/exhibit", "/partners", "/register", "/visit", "/about", "/contact", "/privacy", "/legal"];

export default function sitemap(): MetadataRoute.Sitemap {
  const all = siteConfig.features.showArtists ? [...paths.slice(0, 2), "/artists", ...paths.slice(2)] : paths;
  return all.flatMap((p) =>
    routing.locales.map((l) => ({
      url: `${siteConfig.siteUrl}/${l}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1 : p === "/register" || p === "/program" ? 0.9 : p === "/privacy" || p === "/legal" ? 0.2 : 0.7,
      alternates: { languages: Object.fromEntries(routing.locales.map((x) => [x, `${siteConfig.siteUrl}/${x}${p}`])) },
    })),
  );
}
