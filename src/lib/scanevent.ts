/**
 * ScanEvent Manager link (event 137): registrations and gallery media are managed in the Manager.
 *
 * - Forms: the site's own forms (design of the site) send each registration to the matching Manager form
 *   (one per language), server-side, through the "scanevent" provider (src/lib/forms/providers/scanevent.ts).
 *   The Manager then records it, creates the visitor's ScanEvent account and sends the confirmation e-mail.
 * - Program: read from the site's translated static event data.
 */
import { days as staticDays, type Day } from "@/content/event";

export const scanevent = {
  eventId: 137,
  formsBase: "https://scanevent.net/manager/formulaires/",
  /** Form file names in the Manager, without the language suffix (_fr, _en, _ar). */
  forms: {
    visitor: "visitor_guitarna_expo_2027",
    exhibitor: "event_entreprise_guitarna_expo_2027",
    partner: "partenaire_guitarna_expo_2027",
  },
  /** Photos and YouTube videos added in the Manager (Site web → Ajouter des photos / des vidéos). */
  galleryUrl: process.env.SCANEVENT_GALLERY_URL || "https://atechqrcode.com/fr/mobile/api/v1/events/gallery-public?event=137",
  /** Partners, sponsors and exhibitors validated in the Manager (Partenaires, Sponsors, Stands). */
  companiesUrl: process.env.SCANEVENT_COMPANIES_URL || "https://atechqrcode.com/fr/mobile/api/v1/events/exposants-public?event=137",
  /** Seconds between two reads of the companies. */
  companiesRevalidate: 300,
  /** Visit counter shown in the Manager (Site web → visits). Sent from the browser, production only. */
  pixelUrl: "https://scanevent.net/manager/tracking-pixel?event_id=137",
  /** Seconds between two reads of the gallery. */
  galleryRevalidate: 300,
} as const;

export type ScanEventFormKind = keyof typeof scanevent.forms;

export function scaneventFormUrl(kind: ScanEventFormKind, locale: string): string {
  const lang = locale === "ar" || locale === "en" ? locale : "fr";
  return `${scanevent.formsBase}${scanevent.forms[kind]}_${lang}`;
}

// ---------------------------------------------------------------- program

/** The localized schedule is authoritative; the Manager may still contain outdated session data. */
export async function getProgramDays(): Promise<Day[]> {
  return staticDays;
}

// ---------------------------------------------------------------- gallery

export interface GalleryPhoto { id: number; src: string; mini: string; medium: string }
export interface GalleryVideo { id: number; youtubeId: string; thumbnail: string }
export interface Gallery { photos: GalleryPhoto[]; videos: GalleryVideo[] }

/** The gallery from the Manager; empty when unreachable (the section is then not shown). */
export async function getGallery(): Promise<Gallery> {
  try {
    const res = await fetch(scanevent.galleryUrl, { next: { revalidate: scanevent.galleryRevalidate } });
    if (!res.ok) return { photos: [], videos: [] };
    const json = (await res.json()) as {
      success?: boolean;
      data?: {
        photos?: { id: number; src: string; mini: string; moyenne: string }[];
        videos?: { id: number; youtube_id: string; miniature: string }[];
      };
    };
    if (!json.success) return { photos: [], videos: [] };
    return {
      photos: (json.data?.photos ?? []).map((p) => ({ id: p.id, src: p.src, mini: p.mini, medium: p.moyenne })),
      videos: (json.data?.videos ?? [])
        .filter((v) => /^[A-Za-z0-9_-]{6,20}$/.test(v.youtube_id))
        .map((v) => ({ id: v.id, youtubeId: v.youtube_id, thumbnail: v.miniature })),
    };
  } catch {
    return { photos: [], videos: [] };
  }
}
