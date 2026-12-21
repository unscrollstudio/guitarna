/** Embedded copy of the ScanEvent Manager forms (`npm run forms:snapshot`), used when the Manager can't be reached. */
import type { ScanEventFormKind, SfSchema } from "@/lib/scanevent-form-types";
import visitor_fr from "./visitor_fr.json";
import visitor_en from "./visitor_en.json";
import visitor_ar from "./visitor_ar.json";
import exhibitor_fr from "./exhibitor_fr.json";
import exhibitor_en from "./exhibitor_en.json";
import exhibitor_ar from "./exhibitor_ar.json";
import partner_fr from "./partner_fr.json";
import partner_en from "./partner_en.json";
import partner_ar from "./partner_ar.json";

const snapshots = {
  visitor: { fr: visitor_fr, en: visitor_en, ar: visitor_ar },
  exhibitor: { fr: exhibitor_fr, en: exhibitor_en, ar: exhibitor_ar },
  partner: { fr: partner_fr, en: partner_en, ar: partner_ar },
} as unknown as Record<ScanEventFormKind, Record<SfSchema["lang"], SfSchema>>;

export default snapshots;
