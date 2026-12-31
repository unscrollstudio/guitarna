/**
 * Typed event data. Facts come from `event.source.ts`, which is generated from the kit's
 * donnees_site_web.json. This file only adds structure: ids, session types, artist
 * links, exhibitor categories and sponsoring content from the dossier.
 * Components must read event facts from here, never hard-code them.
 */
import { eventSource as src } from "./event.source";

// ---------------------------------------------------------------- helpers
/** "16h00 – 21h00" → { from: "16:00", to: "21:00" } */
function parseRange(s: string): { from: string; to: string } | null {
  const m = s.match(/(\d{1,2})h(\d{2})\s*[–-]\s*(\d{1,2})h(\d{2})/);
  if (!m) return null;
  return { from: `${m[1]!.padStart(2, "0")}:${m[2]}`, to: `${m[3]!.padStart(2, "0")}:${m[4]}` };
}

function parseTime(s: string): string | null {
  const m = s.match(/^(\d{1,2})h(\d{2})$/);
  if (!m) return null;
  return `${m[1]!.padStart(2, "0")}:${m[2]}`;
}

// ---------------------------------------------------------------- event
export const TZ_OFFSET = "+01:00"; // Africa/Algiers, no DST

const programDays = src.full_program_jan_2027;
const dayHours = programDays.map((d) => parseRange(d.hours)!);
const finalSession = programDays[programDays.length - 1]!.sessions.at(-1)!;

export const event = {
  name: src.event.name,
  editionNumber: 2,
  dates: src.event.dates_iso, // ["2027-01-07", "2027-01-08", "2027-01-09"]
  start: `${src.event.dates_iso[0]}T${dayHours[0]!.from}:00${TZ_OFFSET}`,
  end: `${src.event.dates_iso[2]}T${parseTime(finalSession.slot)!}:00${TZ_OFFSET}`,
  setupDate: src.event.setup_date,
  teardownDate: src.event.teardown_date,
  expectedVisitors: src.event.expected_visitors,
  registrationFormUrl: src.event.registration_url, // the organiser's existing Google Form
  communityFollowers: 27000,
  masterclassCount: 5,
  concertCount: 3,
  entryPriceDA: 0,
  firstEdition: { city: "Constantine", partner: "Institut Français d'Algérie" }, // no date in the kit
  officialVenueRefs: src.event.official_venue_refs,
  sourceText: {
    taglineFr: src.event.tagline_fr,
    taglineAr: src.event.tagline_ar,
    datesFr: src.event.dates_fr,
    datesAr: src.event.dates_ar,
    venueFr: src.event.venue_fr,
    venueAr: src.event.venue_ar,
    admissionFr: src.event.admission_fr,
    admissionAr: src.event.admission_ar,
    summaryFr: src.project_presentation.summary_fr,
    summaryAr: src.project_presentation.summary_ar,
  },
} as const;

export const socialAudience = { tiktok: 12000, facebook: 10000, instagram: 5000 } as const; // dossier p.6

// ---------------------------------------------------------------- venue
export const venue = {
  name: "Palais de la Culture Moufdi Zakaria",
  nameAr: "قصر الثقافة مفدي زكريا",
  district: "Kouba",
  districtAr: "القبة",
  city: "Alger",
  country: "DZ",
  mapsQuery: "Palais de la Culture Moufdi Zakaria, Kouba, Alger",
  get directionsUrl() {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(this.mapsQuery)}`;
  },
  get embedUrl() {
    return `https://www.google.com/maps?q=${encodeURIComponent(this.mapsQuery)}&output=embed`;
  },
  logo: "/brand/palais-de-la-culture.webp",
} as const;

// ---------------------------------------------------------------- program
export type SessionType = "exhibition" | "masterclass" | "showcase" | "ceremony";
export type Slot =
  | { kind: "time"; time: string }
  | { kind: "range"; from: string; to: string }
  | { kind: "daypart"; part: "day" | "evening" };
export type DayId = "d07" | "d08" | "d09";

export interface Session {
  id: string;
  /** Translation key under `sessions` in messages; FR wording is verbatim from the kit. */
  slot: Slot;
  types: SessionType[];
  artistIds: ArtistId[];
  sourceTitleFr: string;
}
export interface Day {
  id: DayId;
  date: string; // ISO date
  numeral: string; // "07"
  opens: string;
  closes: string;
  sessions: Session[];
}

function toSlot(s: string): Slot {
  const r = parseRange(s);
  if (r) return { kind: "range", ...r };
  const time = parseTime(s);
  if (time) return { kind: "time", time };
  return { kind: "daypart", part: /soir/i.test(s) ? "evening" : "day" };
}

/** Enrichment per session, in kit order. Titles and slots still come from the kit. */
const sessionMeta: { id: string; types: SessionType[]; artistIds: ArtistId[] }[][] = [
  [
    { id: "s07_1", types: ["exhibition"], artistIds: [] },
    { id: "s07_2", types: ["masterclass"], artistIds: [] },
    { id: "s07_3", types: ["exhibition"], artistIds: [] },
    { id: "s07_4", types: ["showcase"], artistIds: [] },
  ],
  [
    { id: "s08_1", types: ["exhibition", "masterclass"], artistIds: [] },
    { id: "s08_2", types: ["masterclass"], artistIds: [] },
    { id: "s08_3", types: ["exhibition"], artistIds: [] },
    { id: "s08_4", types: ["showcase"], artistIds: [] },
  ],
  [
    { id: "s09_1", types: ["exhibition", "masterclass"], artistIds: [] },
    { id: "s09_2", types: ["masterclass"], artistIds: [] },
    { id: "s09_3", types: ["exhibition"], artistIds: [] },
    { id: "s09_4", types: ["showcase"], artistIds: [] },
  ],
];

const dayIds: DayId[] = ["d07", "d08", "d09"];

export const days: Day[] = programDays.map((d, i) => ({
  id: dayIds[i]!,
  date: src.event.dates_iso[i]!,
  numeral: src.event.dates_iso[i]!.slice(8, 10),
  opens: dayHours[i]!.from,
  closes: dayHours[i]!.to,
  sessions: d.sessions.map((s, j) => {
    const meta = sessionMeta[i]![j]!;
    return { ...meta, slot: toSlot(s.slot), sourceTitleFr: s.title };
  }),
}));

export const allSessions = days.flatMap((d) => d.sessions.map((s) => ({ ...s, dayId: d.id })));
export const masterclassSessions = allSessions.filter((s) => s.types.includes("masterclass"));

// ---------------------------------------------------------------- artists
export type ArtistId = "abidi" | "aziz" | "toox";
export type Discipline = "guitar" | "mandole" | "bass";
export type Instrument = "acoustic" | "electric" | "mandole" | "mic";

/** Masterclass speakers. Only people confirmed by the organiser may be named here. */
export interface Artist {
  id: ArtistId;
  name: string;
  project?: string;
  discipline: Discipline;
  instrument: Instrument;
  /** Confirmed sessions; empty = schedule to be confirmed. */
  sessionIds: string[];
  /** "invitation": by invitation only. "site": visitors register on this site. */
  access: "invitation" | "site";
  /** Photo path in /public, rendered with the emerald duotone. */
  photo: string;
  /** CSS object-position of the photo in the card. */
  photoPosition?: string;
}

export const artists: Artist[] = [
  { id: "abidi", name: "Nacereddine Abidi", project: "NA Guitar Coach", discipline: "guitar", instrument: "electric", sessionIds: ["s08_1", "s09_1"], access: "invitation", photo: "/artists/nacereddine-abidi.webp" },
  { id: "aziz", name: "Kamel Aziz", discipline: "mandole", instrument: "mandole", sessionIds: ["s09_2"], access: "invitation", photo: "/artists/kamel-aziz.webp", photoPosition: "50% 20%" },
  { id: "toox", name: "Tarek Bradai", project: "Toox", discipline: "bass", instrument: "electric", sessionIds: ["s08_2"], access: "site", photo: "/artists/tarek-bradai-toox.webp", photoPosition: "50% 35%" },
];

export const artistById = Object.fromEntries(artists.map((a) => [a.id, a])) as Record<ArtistId, Artist>;

/** Full credit line, e.g. "Nacereddine Abidi (NA Guitar Coach)". */
export function artistCredit(a: Artist): string {
  return a.project ? `${a.name} (${a.project})` : a.name;
}

// ---------------------------------------------------------------- exhibitors
export type ExhibitorCategory = "lutherie" | "pedals" | "audio" | "instruments" | "coaching" | "events" | "wellbeing";
/** Surface behind the logo inside the white sticker: matches the logo file's own background. */
export type LogoSurface = "black" | "white" | "cream" | "forest";

export interface Exhibitor {
  id: string;
  name: string;
  categories: ExhibitorCategory[];
  /** Empty when the exhibitor has no logo: the name is typeset instead. */
  logo: string;
  logoSurface: LogoSurface;
  /** Logo intrinsic size, for next/image. */
  w: number;
  h: number;
  url?: string;
}

const logoBySourceFile: Record<string, Omit<Exhibitor, "name" | "categories" | "url">> = {
  "01_Farid_Taleb_Lutherie.png": { id: "taleb-lutherie", logo: "/exhibitors/taleb-lutherie.webp", logoSurface: "black", w: 640, h: 606 },
  "02_PLUG_dz.jpg": { id: "plug", logo: "/exhibitors/plug.webp", logoSurface: "black", w: 640, h: 650 },
  "03_LOCAL_Studio.jpg": { id: "local-studio", logo: "/exhibitors/local-studio.webp", logoSurface: "black", w: 640, h: 210 },
  "04_YAC_Events.png": { id: "yac-events", logo: "/exhibitors/yac-events.webp", logoSurface: "black", w: 640, h: 778 },
  "05_Sidman_Effects.png": { id: "sidman-effects", logo: "/exhibitors/sidman-effects.webp", logoSurface: "white", w: 640, h: 290 },
  "06_RG_Electronics.png": { id: "rg-electronics", logo: "/exhibitors/rg-electronics.webp", logoSurface: "forest", w: 640, h: 269 },
  "07_EchoRoots.png": { id: "echoroots", logo: "/exhibitors/echoroots.webp", logoSurface: "cream", w: 492, h: 667 },
  "08_CaraFen.png": { id: "carafen", logo: "/exhibitors/carafen.webp", logoSurface: "cream", w: 492, h: 667 },
  // The kit JSON points at the light-background file; on our dark sticker field we use the
  // official white version supplied in the same folder (no modification).
  "09_Larbaa_Music_Fond_Clair.png": { id: "larbaa-music", logo: "/exhibitors/larbaa-music.webp", logoSurface: "forest", w: 640, h: 344 },
  "Logo_Exposant_NA_Guitar_Coach_Fond_Clair.png": { id: "na-guitar-coach", logo: "/exhibitors/na-guitar-coach.webp", logoSurface: "white", w: 506, h: 443 },
  "Logo_Sound_Waves.jpeg": { id: "sound-waves", logo: "/exhibitors/sound-waves.webp", logoSurface: "black", w: 630, h: 612 },
  "Logo_Iham.jpeg": { id: "iham", logo: "/exhibitors/iham.webp", logoSurface: "black", w: 640, h: 309 },
};

/** Confirmed exhibitors without a logo, by name. */
const withoutLogo: Record<string, Omit<Exhibitor, "name" | "categories" | "url">> = {
  "Abdelhakim's workshop": { id: "abdelhakim-workshop", logo: "", logoSurface: "white", w: 0, h: 0 },
  "Chaffa Khaled": { id: "chaffa-khaled", logo: "", logoSurface: "white", w: 0, h: 0 },
  "Karim Abbas Luthier": { id: "karim-abbas-luthier", logo: "", logoSurface: "white", w: 0, h: 0 },
  "Mustapha Mouhoub": { id: "mustapha-mouhoub", logo: "", logoSurface: "white", w: 0, h: 0 },
  "Karim Tebri": { id: "karim-tebri", logo: "", logoSurface: "white", w: 0, h: 0 },
  "Taleb Broderie": { id: "taleb-broderie", logo: "", logoSurface: "white", w: 0, h: 0 },
};

/** Companies are listed in the ScanEvent Manager (src/lib/scanevent-companies.ts); the list below is the offline copy. */
export const companyCategories: Record<string, ExhibitorCategory[]> = {
  "taleb-lutherie": ["lutherie"],
  plug: ["audio"],
  "local-studio": ["audio"],
  "yac-events": ["events"],
  "sidman-effects": ["pedals"],
  "rg-electronics": ["pedals", "audio"],
  echoroots: ["wellbeing"],
  carafen: ["wellbeing"],
  "larbaa-music": ["instruments"],
  "na-guitar-coach": ["coaching"],
  "sound-waves": ["instruments"],
  "karim-abbas-luthier": ["lutherie"],
  mixili: ["audio"],
  "broadcast-chambers": ["audio"],
};

/** Manager name (lower case, without legal form or brackets) → id of the translated role in messages/*.json → roles. */
export const companyIdByName: Record<string, string> = {
  "taleb lutherie": "taleb-lutherie",
  plug: "plug",
  "local studio sound production": "local-studio",
  "yac events": "yac-events",
  "sidman effects": "sidman-effects",
  "rg electronics": "rg-electronics",
  echoroots: "echoroots",
  carafen: "carafen",
  "larbaa music": "larbaa-music",
  "na guitar coach": "na-guitar-coach",
  "sound waves": "sound-waves",
  iham: "iham",
  "abdelhakim s workshop": "abdelhakim-workshop",
  "chaffa khaled": "chaffa-khaled",
  "karim abbas luthier": "karim-abbas-luthier",
  "mustapha mouhoub": "mustapha-mouhoub",
  "karim tebri": "karim-tebri",
  "taleb broderie": "taleb-broderie",
  mixili: "mixili",
  "broadcast chambers algerie": "broadcast-chambers",
  "television algerienne": "entv",
  scanevent: "scanevent",
  "unscroll studio": "unscroll-studio",
  "zidny agency": "zidny",
};

/** Display names: the presentation MD names the workshop "Taleb Lutherie" (Farid Taleb). */
const displayName: Record<string, string> = { "taleb-lutherie": "Taleb Lutherie" };
const urls: Record<string, string> = { plug: "https://www.plug.dz" };

export const exhibitors: Exhibitor[] = src.confirmed_exhibitors_and_partners
  .filter((e) => !e.logo.startsWith("01_Logos_Officiels"))
  .map((e) => {
    const file = e.logo.split("/").pop()!;
    const base = logoBySourceFile[file] ?? withoutLogo[e.name];
    if (!base) throw new Error(`Unknown exhibitor logo: ${e.name} ${file}`);
    return {
      ...base,
      name: displayName[base.id] ?? e.name,
      categories: companyCategories[base.id] ?? [],
      url: urls[base.id],
    };
  });

export const exhibitorCategories: ExhibitorCategory[] = ["lutherie", "pedals", "audio", "instruments", "coaching", "events", "wellbeing"];

// ---------------------------------------------------------------- sponsoring (dossier)
export type PackId = "premium" | "official" | "associate";
export const packs: { id: PackId; number: 1 | 2 | 3; highlighted?: boolean }[] = [
  { id: "premium", number: 1, highlighted: true },
  { id: "official", number: 2 },
  { id: "associate", number: 3 },
];
export const matrixRows = ["status", "logo", "video", "stand", "stage", "web"] as const;
export const channels = ["signage", "video", "web", "press"] as const;
export const processSteps = ["talk", "choose", "sign", "activate"] as const;

/** Sponsors by tier, shown only when features.showSponsors is on and this list is non-empty. */
export const sponsors: { name: string; tier: PackId; logo: string; url?: string }[] = [];

// ---------------------------------------------------------------- misc
export const pillars = ["exhibition", "masterclasses", "concerts"] as const;
export const objectivesCount = src.project_presentation.objectives.length; // 4
export const audiencesCount = src.project_presentation.target_audiences.length; // 4

/** Partners shown in the home "Our partners" grid (ECSEL-style). Logos live in /public/partners. */
export interface Partner {
  id: string;
  name: string;
  logo: string;
  width: number;
  height: number;
  /** Optional website; the card only becomes a link when this is set. */
  url?: string;
  /** "compact" logos (close to square) get a smaller max-height so they don't look heavier than wide ones. */
  shape: "wide" | "compact";
}

export const partners: Partner[] = [
  { id: "scanevent", name: "ScanEvent", logo: "/partners/scanevent.webp", width: 720, height: 153, shape: "wide" },
  { id: "unscroll-studio", name: "Unscroll Studio", logo: "/partners/unscroll-studio.webp", width: 720, height: 122, shape: "wide" },
  { id: "zidny", name: "Zidny", logo: "/partners/zidny.webp", width: 536, height: 217, shape: "compact" },
];
