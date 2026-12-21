/**
 * ScanEvent Manager link (event 137): the registration forms and the program are managed in the Manager.
 *
 * - Forms: the site's own forms (design of the site) send each registration to the matching Manager form
 *   (one per language), server-side, through the "scanevent" provider (src/lib/forms/providers/scanevent.ts).
 *   The Manager then records it, creates the visitor's ScanEvent account and sends the confirmation e-mail.
 * - Program: read from the Manager's public program endpoint, refreshed every 5 minutes (no redeploy needed).
 *   If the endpoint can't be reached, the static program from src/content/event.ts is shown.
 */
import { days as staticDays, allSessions, artists, type Day, type DayId, type Session, type SessionType, type ArtistId } from "@/content/event";

export const scanevent = {
  eventId: 137,
  formsBase: "https://scanevent.net/manager/formulaires/",
  /** Form file names in the Manager, without the language suffix (_fr, _en, _ar). */
  forms: {
    visitor: "visitor_guitarna_expo_2027",
    exhibitor: "event_entreprise_guitarna_expo_2027",
    partner: "partenaire_guitarna_expo_2027",
  },
  programUrl: "https://atechqrcode.com/fr/mobile/api/v1/programs/public?event=137",
  /** Photos and YouTube videos added in the Manager (Site web → Ajouter des photos / des vidéos). */
  galleryUrl: process.env.SCANEVENT_GALLERY_URL || "https://atechqrcode.com/fr/mobile/api/v1/events/gallery-public?event=137",
  /** Visit counter shown in the Manager (Site web → visits). Sent from the browser, production only. */
  pixelUrl: "https://scanevent.net/manager/tracking-pixel?event_id=137",
  /** Seconds between two reads of the program and of the gallery. */
  programRevalidate: 300,
} as const;

export type ScanEventFormKind = keyof typeof scanevent.forms;

export function scaneventFormUrl(kind: ScanEventFormKind, locale: string): string {
  const lang = locale === "ar" || locale === "en" ? locale : "fr";
  return `${scanevent.formsBase}${scanevent.forms[kind]}_${lang}`;
}

// ---------------------------------------------------------------- program

interface ApiSpeaker { id: number; nom_complet: string; fonction: string; entreprise: string; photo_url: string | null }
interface ApiSession {
  id: number;
  date: string | null;
  jour: string;
  heure_debut: string | null;
  heure_fin: string | null;
  type: string;
  titre: string;
  description: string;
  lieu: string;
  speakers: ApiSpeaker[];
}

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Sessions already known by the site (titles translated in messages/*.json), found by their French title. */
const knownByTitle = new Map(allSessions.map((s) => [norm(s.sourceTitleFr), s]));
const artistByName = new Map(artists.map((a) => [norm(a.name), a.id]));
const dayIdByDate = new Map(staticDays.map((d) => [d.date, d.id]));

function typesOf(s: ApiSession): SessionType[] {
  const t = norm(s.type);
  const title = norm(s.titre);
  const out: SessionType[] = [];
  if (t.startsWith("expo")) out.push("exhibition");
  if (t.startsWith("masterclass") || t.startsWith("atelier")) out.push("masterclass");
  if (t.startsWith("ceremon")) out.push("ceremony");
  if (t.startsWith("showcase") || t.startsWith("concert") || /\b(showcase|concert)\b/.test(title)) out.push("showcase");
  return out;
}

function toSession(s: ApiSession): Session {
  const known = knownByTitle.get(norm(s.titre));
  const slot: Session["slot"] =
    s.heure_debut && s.heure_fin
      ? { kind: "range", from: s.heure_debut, to: s.heure_fin }
      : { kind: "daypart", part: /soir|evening|ليل|مساء/i.test(s.jour) ? "evening" : "day" };
  const types = typesOf(s);
  if (known) {
    // Same session as the site's own program: keep its translations and artist links, take times and type from the Manager.
    return { ...known, slot, types: types.length ? types : known.types };
  }
  const artistIds = s.speakers.map((sp) => artistByName.get(norm(sp.nom_complet))).filter(Boolean) as ArtistId[];
  const credit = s.speakers.map((sp) => (sp.entreprise ? `${sp.nom_complet} (${sp.entreprise})` : sp.nom_complet)).join(" · ");
  return {
    id: `m${s.id}`,
    slot,
    types,
    artistIds,
    sourceTitleFr: s.titre,
    label: s.titre,
    credit: credit || undefined,
  };
}

/** The program for the site: from the Manager when reachable, otherwise the static program. */
export async function getProgramDays(): Promise<Day[]> {
  try {
    const res = await fetch(scanevent.programUrl, { next: { revalidate: scanevent.programRevalidate } });
    if (!res.ok) return staticDays;
    const json = (await res.json()) as { success?: boolean; data?: { sessions?: ApiSession[] } };
    const sessions = json.success ? json.data?.sessions ?? [] : [];
    if (!sessions.length) return staticDays;
    const byDay = new Map<DayId, Session[]>();
    for (const s of sessions) {
      const dayId = s.date ? dayIdByDate.get(s.date) : undefined;
      if (!dayId) continue; // a date outside the three fair days is not shown
      byDay.set(dayId, [...(byDay.get(dayId) ?? []), toSession(s)]);
    }
    if (!byDay.size) return staticDays;
    return staticDays.map((d) => ({ ...d, sessions: byDay.get(d.id) ?? [] }));
  } catch {
    return staticDays;
  }
}

// ---------------------------------------------------------------- gallery

export interface GalleryPhoto { id: number; src: string; mini: string; medium: string }
export interface GalleryVideo { id: number; youtubeId: string; thumbnail: string }
export interface Gallery { photos: GalleryPhoto[]; videos: GalleryVideo[] }

/** The gallery from the Manager; empty when unreachable (the section is then not shown). */
export async function getGallery(): Promise<Gallery> {
  try {
    const res = await fetch(scanevent.galleryUrl, { next: { revalidate: scanevent.programRevalidate } });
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
