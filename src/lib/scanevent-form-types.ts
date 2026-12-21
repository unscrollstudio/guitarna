/**
 * Shape of a ScanEvent Manager form, as read from the live form (src/lib/scanevent-forms.ts)
 * and drawn by the site (src/components/forms/ScanEventForm.tsx). Shared by server and browser.
 */
export type ScanEventFormKind = "visitor" | "exhibitor" | "partner";

export type SfOption = { value: string; label: string };

export type SfField = {
  kind: "field";
  /** Name posted to the Manager form ("jours_visite[]" for a multiple choice). */
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "url" | "number" | "date" | "textarea" | "select" | "radio" | "checkbox";
  required: boolean;
  placeholder: string | null;
  options: SfOption[];
  /** Spans the two columns (long texts, choice groups, or as laid out in the Manager). */
  full: boolean;
};

export type SfSection = { kind: "section"; title: string; text: string | null };

export type SfSchema = {
  lang: "fr" | "en" | "ar";
  items: (SfField | SfSection)[];
  /** Consent text set in the Manager, with its privacy link if any. */
  consent: { before: string; link: { href: string; label: string } | null; after: string } | null;
};

/** Answer of /api/scanevent-form/[kind]. */
export type SfResult =
  | { ok: true; title: string | null; message: string | null }
  | { ok: false; message: string; field?: string };
