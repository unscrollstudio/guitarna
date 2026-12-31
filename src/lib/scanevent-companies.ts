/**
 * Partners, sponsors and exhibitors validated in the ScanEvent Manager (event 137). Validating, editing or removing a
 * company in the Manager updates the site within a few minutes, without a new deployment.
 *
 * The Manager gives the name, logo (on a white background) and website. The site only adds what the Manager does not
 * have: the translated role and the categories of the companies it already knows (matched by name).
 */
import { getTranslations } from "next-intl/server";
import { exhibitors as staticExhibitors, partners as staticPartners, companyCategories, companyIdByName, type ExhibitorCategory, type LogoSurface } from "@/content/event";
import { scanevent } from "@/lib/scanevent";

interface ManagerCompany { id: number; nom: string; secteur: string; site: string; logo: string }
interface ManagerLists { partenaires: ManagerCompany[]; sponsors: ManagerCompany[]; exposants: ManagerCompany[] }

export interface ExhibitorView {
  id: string;
  name: string;
  role: string;
  categories: ExhibitorCategory[];
  /** Empty when there is no logo: the name is typeset instead. */
  logo: string;
  logoSurface: LogoSurface;
  url?: string;
}
export interface PartnerView { id: string; name: string; logo: string; url?: string }

/** "SARL Zidny Agency" → "zidny agency", "PLUG (SARL Plug and Play)" → "plug". */
function nameKey(name: string): string {
  return name
    .replace(/\([^)]*\)/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\b(sarl|eurl|spas|spa|snc|ets)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function getLists(): Promise<ManagerLists | null> {
  try {
    const res = await fetch(scanevent.companiesUrl, { next: { revalidate: scanevent.companiesRevalidate } });
    const json = (await res.json()) as { success?: boolean; data?: ManagerLists };
    if (!res.ok || !json.success || !json.data) throw new Error(`ScanEvent companies: HTTP ${res.status}`);
    return json.data;
  } catch (e) {
    // Online, a failed refresh must not replace the current list: Next.js keeps serving the last good page.
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw e;
    return null; // build or local development: lists of src/content/event.ts
  }
}

const knownId = (name: string) => companyIdByName[nameKey(name)];
const idOf = (c: ManagerCompany) => knownId(c.nom) ?? `se-${c.id}`;
const isImage = (url: string) => url.startsWith("https://scanevent.net/manager/uploads/");

/** Validated partners, then sponsors. */
export async function getPartners(): Promise<PartnerView[]> {
  const lists = await getLists();
  const all = [...(lists?.partenaires ?? []), ...(lists?.sponsors ?? [])];
  if (!all.length) return staticPartners;
  const seen = new Set<string>();
  return all
    .filter((c) => !seen.has(nameKey(c.nom)) && seen.add(nameKey(c.nom)))
    .map((c) => ({ id: idOf(c), name: c.nom, logo: isImage(c.logo) ? c.logo : "", url: c.site || undefined }));
}

/** Validated stands: the companies the site already lists keep their order, the new ones follow. */
export async function getExhibitors(locale: string): Promise<ExhibitorView[]> {
  const [lists, t] = await Promise.all([getLists(), getTranslations({ locale, namespace: "roles" })]);
  if (!lists?.exposants.length) return staticExhibitors.map((e) => ({ ...e, role: t(e.id) }));

  const partnerKeys = new Set([...lists.partenaires, ...lists.sponsors].map((c) => nameKey(c.nom)));
  const rank = new Map(staticExhibitors.map((e, i) => [e.id, i]));
  return lists.exposants
    .map((c): ExhibitorView => {
      const id = idOf(c);
      const generic = t(partnerKeys.has(nameKey(c.nom)) ? "partner" : "exhibitor");
      return {
        id,
        name: staticExhibitors.find((e) => e.id === id)?.name ?? c.nom,
        // The Manager's sector is in French only.
        role: t.has(id) ? t(id) : locale === "fr" && c.secteur ? `${generic} – ${c.secteur}` : generic,
        categories: companyCategories[id] ?? [],
        logo: isImage(c.logo) ? c.logo : "",
        logoSurface: "white",
        url: c.site || undefined,
      };
    })
    .sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
}
