import { siteConfig } from "@/config/site.config";

export type NavKey = "program" | "artists" | "exhibitors" | "partners" | "visit" | "about" | "contact";
export const navHref: Record<NavKey, string> = {
  program: "/program",
  artists: "/artists",
  exhibitors: "/exhibitors",
  partners: "/partners",
  visit: "/visit",
  about: "/about",
  contact: "/contact",
};

export const mainNav: NavKey[] = (["program", "artists", "exhibitors", "partners", "visit", "about"] as NavKey[]).filter(
  (k) => k !== "artists" || siteConfig.features.showArtists,
);
