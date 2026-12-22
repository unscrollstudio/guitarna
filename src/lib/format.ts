import type { Slot } from "@/content/event";

/** Latin digits everywhere (Algerian usage), locale-specific grouping. */
export function formatNumber(n: number, locale: string) {
  const tag = locale === "ar" ? "ar-DZ-u-nu-latn" : locale === "fr" ? "fr-FR" : "en-GB";
  return new Intl.NumberFormat(tag).format(n);
}

/** "16:00" → "16h00" in French (as in the kit), unchanged otherwise. */
export function formatTime(hhmm: string, locale: string) {
  return locale === "fr" ? hhmm.replace(":", "h") : hhmm;
}

export function formatRange(from: string, to: string, locale: string) {
  return `${formatTime(from, locale)}–${formatTime(to, locale)}`;
}

export function slotLabel(slot: Slot, locale: string, dayparts: { day: string; evening: string }) {
  if (slot.kind === "range") return formatRange(slot.from, slot.to, locale);
  if (slot.kind === "time") return formatTime(slot.time, locale);
  return dayparts[slot.part];
}
