import { randomUUID } from "node:crypto";
import type { FormType } from "../schemas";
import type { FormProvider } from "./types";
import { OUTSIDE_ALGERIA, wilayas } from "@/content/wilayas";
import { scaneventFormUrl, type ScanEventFormKind } from "@/lib/scanevent";
import fr from "../../../../messages/fr.json";
import en from "../../../../messages/en.json";
import ar from "../../../../messages/ar.json";

/**
 * ScanEvent provider: the visitor, exhibitor and sponsor forms of the site keep their own design,
 * and each validated registration is sent, server-side, to the matching ScanEvent Manager form
 * (event 137, one form per language). The Manager stores it in the event's lists, creates the
 * visitor's ScanEvent account and sends the confirmation e-mail, exactly as if the person had
 * filled the Manager form.
 *
 * Field names and option labels are those of the Manager forms, which were built from the site's
 * own texts (messages/*.json): a code chosen on the site ("25-34", "musician", "d08"…) is sent as
 * the label shown in that language.
 */

type Lang = "fr" | "en" | "ar";
const MESSAGES = { fr, en, ar } as const;
const KIND: Partial<Record<FormType, ScanEventFormKind>> = { visitor: "visitor", exhibitor: "exhibitor", sponsor: "partner" };

/** Texts that exist only in the Manager forms. */
const OUTSIDE: Record<Lang, string> = { fr: "Hors Algérie", en: "Outside Algeria", ar: "خارج الجزائر" };
const STAND_NEEDS: Record<Lang, { power: string; table: string }> = {
  fr: { power: "J'ai besoin d'électricité", table: "J'ai besoin d'une table" },
  en: { power: "I need power", table: "I need a table" },
  ar: { power: "أحتاج إلى الكهرباء", table: "أحتاج إلى طاولة" },
};

const langOf = (locale?: string): Lang => (locale === "ar" || locale === "en" ? locale : "fr");

function wilayaLabel(code: string, lang: Lang): string {
  if (code === OUTSIDE_ALGERIA) return OUTSIDE[lang];
  const w = wilayas.find((x) => x.code === code);
  return w ? `${w.code} - ${lang === "ar" ? w.ar : w.fr}` : code;
}

/** "Samir Benali" → prénom "Samir", nom "Benali" (the Manager forms ask for both). */
function splitName(full: string): { prenom: string; nom: string } {
  const parts = String(full).trim().split(/\s+/);
  if (parts.length < 2) return { prenom: parts[0] ?? "", nom: parts[0] ?? "" };
  return { prenom: parts[0]!, nom: parts.slice(1).join(" ") };
}

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const list = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);

/** The POST body of the Manager form, in its own field names. */
export function scaneventFields(type: FormType, d: Record<string, unknown>, lang: Lang): URLSearchParams {
  const m = MESSAGES[lang];
  const f = m.forms as unknown as Record<string, Record<string, string>>;
  const days = m.days as unknown as Record<string, { weekday: string; date: string }>;
  const p = new URLSearchParams();
  const put = (k: string, v: unknown) => { if (str(v) !== "") p.append(k, str(v)); };
  const putAll = (k: string, vs: string[]) => vs.forEach((v) => p.append(`${k}[]`, v));

  if (type === "visitor") {
    put("prenom", d.firstName);
    put("nom", d.lastName);
    put("email", d.email);
    put("whatsapp", d.phone);
    put("wilaya", wilayaLabel(str(d.wilaya), lang));
    put("tranche_age", f.ageRanges?.[str(d.ageRange)] ?? d.ageRange);
    put("profil", f.profiles?.[str(d.profile)] ?? d.profile);
    putAll("jours_visite", list(d.days).map((id) => (days[id] ? `${days[id].weekday} ${days[id].date}` : id)));
    putAll("masterclasses", list(d.masterclasses).map((id) => (f.masterclassOptions?.[id] ?? id).replace(/, /g, " – ").replace(/,/g, " –")));
  } else if (type === "exhibitor") {
    const n = splitName(str(d.contactName));
    put("entreprise", d.company);
    put("activite", f.activities?.[str(d.activity)] ?? d.activity);
    put("site_web", d.website);
    put("prenom", n.prenom);
    put("nom", n.nom);
    put("telephone", d.phone);
    put("email", d.email);
    put("wilaya", wilayaLabel(str(d.wilaya), lang));
    put("produits_exposes", d.exhibits);
    put("taille_stand_souhaitee", d.standSize);
    putAll("besoins_stand", [d.standPower ? STAND_NEEDS[lang].power : "", d.standTable ? STAND_NEEDS[lang].table : ""].filter(Boolean));
    put("message", d.message);
  } else if (type === "sponsor") {
    const n = splitName(str(d.contactName));
    put("entreprise", d.company);
    put("secteur_activite", d.sector);
    put("prenom", n.prenom);
    put("nom", n.nom);
    put("fonction", d.role);
    put("telephone", d.phone);
    put("email", d.email);
    putAll("interet", list(d.interest).map((id) => f.interests?.[id] ?? id));
    put("message", d.message);
  }
  p.append("gdpr_consent", "1"); // checked on the site (required by the schema)
  return p;
}

export const scaneventProvider: FormProvider = {
  name: "scanevent",
  async submit(type, data, meta) {
    const kind = KIND[type];
    if (!kind) throw new Error(`ScanEvent: no Manager form for "${type}"`);
    const lang = langOf(meta.locale);
    const res = await fetch(scaneventFormUrl(kind, lang), {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "User-Agent": "GuitarNA-Expo-Site/1.0 (+https://www.guitarnaexpo.com)",
        Accept: "text/html",
      },
      body: scaneventFields(type, data, lang).toString(),
      redirect: "follow",
      signal: AbortSignal.timeout(25_000),
      cache: "no-store",
    });
    const html = await res.text();
    // The Manager form answers with its own page: success modal on success, an alert on error.
    if (!res.ok || !html.includes('id="successModal"')) {
      const err = /class="alert alert-error">([^<]{0,300})/.exec(html)?.[1]?.trim();
      throw new Error(`ScanEvent form ${kind}/${lang}: HTTP ${res.status}${err ? ` — ${err}` : " — no confirmation"}`);
    }
    return { id: randomUUID() };
  },
};
