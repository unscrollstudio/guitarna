/**
 * Site-wide configuration. Contacts live here (not in components) because they will
 * switch to professional addresses on the new domain.
 */
export const siteConfig = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),

  contacts: {
    organiser: {
      name: "ABIDI Nacereddine",
      displayName: "Nacereddine Abidi",
      brand: "Nacereddine Abidi Guitar Coach",
      phone: "+213 661 40 89 47",
      email: "nacereddine.abidi@gmail.com",
      /** Portrait supplied by the organiser (with the NA Guitar Coach mark). */
      photo: "/team/nacereddine-abidi.webp" as string | undefined,
    },
    partnerships: {
      name: "MANSOURI Ayoub",
      displayName: "Ayoub Mansouri",
      phone: "+213 540 46 22 33",
      whatsapp: "213540462233",
      email: "ayoubms.space@gmail.com",
    },
    general: {
      email: "", // TODO: general contact address on the new domain
    },
  },

  /** Floating WhatsApp button → organiser. Pre-filled message is translated (messages: whatsapp.message). */
  whatsapp: { number: "213661408947" },

  /** Empty url = icon hidden. */
  socials: [
    { id: "instagram", label: "Instagram · GuitarNA Expo", handle: "@guitarnaexpo", url: "https://www.instagram.com/guitarnaexpo/" },
    { id: "instagram", label: "Instagram · NA Guitar Coach", handle: "@naguitarcoach", url: "https://www.instagram.com/naguitarcoach/" },
    { id: "tiktok", label: "TikTok · NA Guitar Coach", handle: "@naguitarcoach", url: "https://www.tiktok.com/@naguitarcoach" },
    { id: "facebook", label: "Facebook · Guitarna Expo", handle: "Guitarna Expo", url: "" }, // TODO: URL unknown
    { id: "facebook", label: "Facebook · NA Guitar Coach", handle: "NA Guitar Coach", url: "" }, // TODO: URL unknown
  ] as { id: "instagram" | "tiktok" | "facebook"; label: string; handle: string; url: string }[],

  credits: { name: "Unscroll Studio", url: "" /* TODO: studio URL */ },

  features: {
    /**
     * Artists section + /artists page (editorial rule: switchable by one flag).
     * On by default; a build with NEXT_PUBLIC_FEATURE_SHOW_ARTISTS=false turns it off (used by the e2e flag test).
     */
    showArtists: process.env.NEXT_PUBLIC_FEATURE_SHOW_ARTISTS !== "false",
    /** Sponsors-by-tier block on /partners (also needs entries in content/event.ts → sponsors). */
    showSponsors: false,
  },
} as const;

export type SiteConfig = typeof siteConfig;

export const telHref = (phone: string) => `tel:${phone.replace(/\s+/g, "")}`;
export const waHref = (number: string, text?: string) =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const generalEmail = () => siteConfig.contacts.general.email || siteConfig.contacts.organiser.email;
