/**
 * Form schemas, shared by the client (react-hook-form) and the API route (server validation).
 * Error messages are translation keys under forms.errors.* in messages/*.json.
 */
import { z } from "zod";
import { wilayaCodes } from "@/content/wilayas";
import { artists } from "@/content/event";

export const FORM_TYPES = ["visitor", "exhibitor", "sponsor", "contact"] as const;
export type FormType = (typeof FORM_TYPES)[number];

/** Honeypot field name: hidden from humans, bots tend to fill it. */
export const HONEYPOT = "fax";

/** Algerian numbers: +213 / 00213 / 0, then mobile (5,6,7 + 8 digits) or landline (2,3,4 + 7 digits). */
export const DZ_PHONE = /^(?:\+213|00213|0)(?:[567]\d{8}|[234]\d{7})$/;
export const normalisePhone = (s: string) => s.replace(/[\s.\-()]/g, "");

const text = (max = 120) => z.string().trim().min(1, "required").max(max, "tooLong");
const optionalText = (max = 2000) => z.string().trim().max(max, "tooLong").optional().or(z.literal(""));
const email = z.string().trim().min(1, "required").max(160, "tooLong").email("email");
const phone = z
  .string()
  .trim()
  .min(1, "required")
  .transform(normalisePhone)
  .pipe(z.string().regex(DZ_PHONE, "phone"));
const consent = z.boolean().refine((v) => v === true, "consent");
const wilaya = z.enum(wilayaCodes as [string, ...string[]], { error: "required" });

export const AGE_RANGES = ["under18", "18-24", "25-34", "35-44", "45-54", "55plus"] as const;
export const PROFILES = ["visitor", "musician", "student", "professional", "creator"] as const;
export const DAY_IDS = ["d07", "d08", "d09"] as const;
/** Only the masterclasses open to registration on the site (the others are by invitation). */
export const MASTERCLASS_IDS = artists.filter((a) => a.access === "site").map((a) => a.id) as [string, ...string[]];
export const ACTIVITIES = ["luthier", "pedals", "shop", "school", "association", "audio", "other"] as const;
export const INTERESTS = ["premium", "official", "associate", "exclusive", "inkind"] as const;

export const visitorSchema = z.object({
  firstName: text(80),
  lastName: text(80),
  email,
  phone,
  wilaya,
  ageRange: z.enum(AGE_RANGES, { error: "required" }),
  profile: z.enum(PROFILES, { error: "required" }),
  days: z.array(z.enum(DAY_IDS)).min(1, "minDays"),
  masterclasses: z.array(z.enum(MASTERCLASS_IDS)),
  consent,
});

export const exhibitorSchema = z.object({
  company: text(120),
  activity: z.enum(ACTIVITIES, { error: "required" }),
  contactName: text(120),
  phone,
  email,
  wilaya,
  website: optionalText(200),
  exhibits: text(1500),
  standSize: optionalText(80),
  standPower: z.boolean(),
  standTable: z.boolean(),
  message: optionalText(2000),
  consent,
});

export const sponsorSchema = z.object({
  company: text(120),
  sector: text(120),
  contactName: text(120),
  role: text(120),
  phone,
  email,
  interest: z.array(z.enum(INTERESTS)).min(1, "minInterest"),
  message: optionalText(2000),
  consent,
});

export const contactSchema = z.object({
  name: text(120),
  email,
  subject: text(160),
  message: text(3000),
});

export const schemas = {
  visitor: visitorSchema,
  exhibitor: exhibitorSchema,
  sponsor: sponsorSchema,
  contact: contactSchema,
} as const;

export type FormData<T extends FormType> = z.output<(typeof schemas)[T]>;
export type FormInput<T extends FormType> = z.input<(typeof schemas)[T]>;
