/**
 * The single, swappable form adapter used by every form on the site.
 * It posts to /api/forms/[type]; the route validates with the same zod schema and
 * forwards it: visitor, exhibitor and sponsor registrations to the ScanEvent Manager, the contact form to the
 * provider chosen by FORMS_PROVIDER (mock | google-sheets | custom).
 */
import { HONEYPOT, type FormData, type FormType } from "./schemas";

export type SubmitResult = { ok: true; id: string };
export class FormSubmitError extends Error {
  constructor(
    public kind: "validation" | "rate" | "server" | "network",
    public fieldErrors?: Record<string, string[]>,
  ) {
    super(kind);
  }
}

export async function submitForm<T extends FormType>(type: T, data: FormData<T>, honeypot = ""): Promise<SubmitResult> {
  let res: Response;
  try {
    res = await fetch(`/api/forms/${type}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Form-Locale": document.documentElement.lang || "fr" },
      body: JSON.stringify({ ...data, [HONEYPOT]: honeypot }),
    });
  } catch {
    throw new FormSubmitError("network");
  }
  const json = (await res.json().catch(() => null)) as { ok?: boolean; id?: string; errors?: Record<string, string[]> } | null;
  if (res.status === 429) throw new FormSubmitError("rate");
  if (res.status === 422) throw new FormSubmitError("validation", json?.errors);
  if (!res.ok || !json?.ok || !json.id) throw new FormSubmitError("server");
  return { ok: true, id: json.id };
}
