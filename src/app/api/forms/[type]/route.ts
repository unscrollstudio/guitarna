import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { FORM_TYPES, HONEYPOT, schemas, type FormType } from "@/lib/forms/schemas";
import { getProvider, providerFor, viaScanEvent } from "@/lib/forms/providers";
import { rateLimit } from "@/lib/forms/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ type: string }> }) {
  const { type } = await ctx.params;
  if (!FORM_TYPES.includes(type as FormType)) return NextResponse.json({ ok: false }, { status: 404 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  if (!rateLimit(`${ip}:${type}`)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });

  let parsedJson: unknown;
  try {
    parsedJson = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  // Only a plain JSON object is a form payload (null, arrays, stringsâ€¦ would crash or mislead below).
  if (typeof parsedJson !== "object" || parsedJson === null || Array.isArray(parsedJson)) {
    return NextResponse.json({ ok: false, error: "bad_payload" }, { status: 400 });
  }
  const body = parsedJson as Record<string, unknown>;

  // Honeypot: pretend success, store nothing.
  if (typeof body[HONEYPOT] === "string" && (body[HONEYPOT] as string).length > 0) {
    return NextResponse.json({ ok: true, id: randomUUID() });
  }
  delete body[HONEYPOT];

  const parsed = schemas[type as FormType].safeParse(body);
  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "_");
      (errors[k] ??= []).push(issue.message);
    }
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const meta = {
    receivedAt: new Date().toISOString(),
    // Language of the page the form was sent from (the ScanEvent form of that language is used).
    locale: (req.headers.get("x-form-locale") ?? req.headers.get("accept-language") ?? "").slice(0, 2),
  };
  try {
    const { id } = await providerFor(type as FormType).submit(type as FormType, parsed.data as Record<string, unknown>, meta);
    // A copy also goes to the provider set by FORMS_PROVIDER (e.g. Google Sheets), if any; never blocking.
    if (viaScanEvent(type as FormType) && (process.env.FORMS_PROVIDER ?? "mock").toLowerCase() !== "mock") {
      await getProvider().submit(type as FormType, parsed.data as Record<string, unknown>, meta)
        .catch((e) => console.error("[forms] copy to FORMS_PROVIDER failed", e));
    }
    return NextResponse.json({ ok: true, id });
  } catch (e) {
    console.error("[forms] provider error", e);
    return NextResponse.json({ ok: false, error: "provider_error" }, { status: 502 });
  }
}
