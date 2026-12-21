/**
 * ScanEvent Manager forms, drawn by the site (same principle as the ECSEL EXPO site).
 *
 * The visitor, exhibitor and partner forms are built in the ScanEvent Manager (event 137, one form
 * per language). The site reads the live form — fields, choices, required marks, sections, consent
 * text — and draws it with its own design (src/components/forms/ScanEventForm.tsx). Answers are
 * relayed to that same Manager form (src/app/api/scanevent-form/[kind]/route.ts), which keeps the
 * final validation, the storage, the visitor's ScanEvent account and the e-mails.
 *
 * A change saved in the Manager shows up on the site within 10 minutes, without a redeploy.
 * If the Manager can't be reached, the copy in src/content/scanevent-forms/ is used
 * (refresh it with `npm run forms:snapshot`).
 *
 * Server only.
 */
import { scaneventFormUrl } from "@/lib/scanevent";
import type { ScanEventFormKind, SfSchema } from "@/lib/scanevent-form-types";
import { parseScanEventForm } from "@/lib/scanevent-form-parse";
import snapshots from "@/content/scanevent-forms";

export const SCANEVENT_FORMS_REVALIDATE = 600;
export const SCANEVENT_UA = "GuitarNA-Expo-Site/1.0 (+https://www.guitarnaexpo.com)";

type Lang = SfSchema["lang"];
export const langOf = (locale: string): Lang => (locale === "ar" || locale === "en" ? locale : "fr");

/** ScanEvent link turned off (e2e suite): the embedded copy only, nothing leaves the server. */
export const scaneventOffline = () => (process.env.SCANEVENT_FORMS ?? "on").toLowerCase() === "off";

/** Live form (cached 10 minutes), or the embedded copy when the Manager can't be reached. */
export async function getScanEventForm(kind: ScanEventFormKind, locale: string): Promise<SfSchema> {
  const lang = langOf(locale);
  const copy = snapshots[kind][lang];
  if (scaneventOffline()) return copy;
  try {
    const res = await fetch(scaneventFormUrl(kind, lang), {
      headers: { "User-Agent": SCANEVENT_UA },
      next: { revalidate: SCANEVENT_FORMS_REVALIDATE },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return copy;
    return parseScanEventForm(await res.text(), lang);
  } catch {
    return copy;
  }
}
