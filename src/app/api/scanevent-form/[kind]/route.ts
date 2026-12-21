/**
 * Relay of the ScanEvent forms drawn by the site (src/components/forms/ScanEventForm.tsx).
 * POST { lang, values, consent, fax } → checks the answers against the live Manager form, then posts
 * them to that form, which keeps the last word: validation, storage, visitor account, e-mails.
 * Answer: { ok: true, title, message } (texts set by the organiser in the Manager) or { ok: false, message, field? }.
 */
import { NextResponse, type NextRequest } from "next/server";
import { HONEYPOT } from "@/lib/forms/schemas";
import { rateLimit } from "@/lib/forms/rate-limit";
import { scaneventFormUrl } from "@/lib/scanevent";
import { getScanEventForm, langOf, scaneventOffline, SCANEVENT_UA } from "@/lib/scanevent-forms";
import type { ScanEventFormKind, SfResult } from "@/lib/scanevent-form-types";

export const dynamic = "force-dynamic";

const KINDS: ScanEventFormKind[] = ["visitor", "exhibitor", "partner"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const reply = (r: SfResult, status = 200) => NextResponse.json(r, { status });
const textOf = (html: string) =>
  html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")
    .replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ").trim();

export async function POST(req: NextRequest, ctx: { params: Promise<{ kind: string }> }) {
  const { kind } = await ctx.params;
  if (!KINDS.includes(kind as ScanEventFormKind)) return reply({ ok: false, message: "unknown_form" }, 404);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  if (!rateLimit(`${ip}:scanevent:${kind}`)) return reply({ ok: false, message: "rate_limited" }, 429);

  let body: { lang?: string; values?: Record<string, unknown>; consent?: boolean; [HONEYPOT]?: string };
  try {
    body = await req.json();
  } catch {
    return reply({ ok: false, message: "bad_json" }, 400);
  }
  if (typeof body !== "object" || body === null) return reply({ ok: false, message: "bad_payload" }, 400);
  // Honeypot: bots see a success, nothing is sent.
  if (typeof body[HONEYPOT] === "string" && body[HONEYPOT]!.length > 0) return reply({ ok: true, title: null, message: null });

  const lang = langOf(String(body.lang ?? "fr"));
  const schema = await getScanEventForm(kind as ScanEventFormKind, lang);
  const values = (body.values && typeof body.values === "object" ? body.values : {}) as Record<string, unknown>;

  // Same checks as the form in the browser (it can be bypassed); the Manager form checks again.
  const post = new URLSearchParams();
  for (const f of schema.items) {
    if (f.kind !== "field") continue;
    const raw = values[f.name];
    if (f.type === "checkbox") {
      const allowed = new Set(f.options.map((o) => o.value));
      const chosen = (Array.isArray(raw) ? raw : []).map(String).filter((v) => allowed.has(v));
      if (f.required && !chosen.length) return reply({ ok: false, message: "required", field: f.name }, 422);
      chosen.forEach((v) => post.append(f.name, v));
      continue;
    }
    const v = String(raw ?? "").trim().slice(0, 3000);
    if (f.required && !v) return reply({ ok: false, message: "required", field: f.name }, 422);
    if (v && (f.type === "select" || f.type === "radio") && !f.options.some((o) => o.value === v)) {
      return reply({ ok: false, message: "required", field: f.name }, 422);
    }
    if (v && f.type === "email" && !EMAIL.test(v)) return reply({ ok: false, message: "email", field: f.name }, 422);
    if (v) post.append(f.name, v);
  }
  if (body.consent !== true) return reply({ ok: false, message: "consent", field: "gdpr_consent" }, 422);
  post.append("gdpr_consent", "1");

  // e2e suite: the ScanEvent link is off, nothing leaves the server.
  if (scaneventOffline()) return reply({ ok: true, title: null, message: null });

  let html = "";
  try {
    const res = await fetch(scaneventFormUrl(kind as ScanEventFormKind, lang), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "User-Agent": SCANEVENT_UA },
      body: post.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(25_000),
    });
    html = await res.text();
  } catch (e) {
    console.error("[scanevent-form] relay failed", kind, lang, e);
    return reply({ ok: false, message: "server" }, 502);
  }
  // The Manager form answers with its success modal, or with an alert.
  if (html.includes('id="successModal"')) {
    const title = /<h3 class="modal-title">([\s\S]*?)<\/h3>/i.exec(html)?.[1];
    const text = /<p class="modal-text">([\s\S]*?)<\/p>/i.exec(html)?.[1];
    return reply({ ok: true, title: title ? textOf(title) || null : null, message: text ? textOf(text) || null : null });
  }
  const alert = /<div class="alert alert-error">([\s\S]*?)<\/div>/i.exec(html)?.[1];
  if (alert) return reply({ ok: false, message: textOf(alert) }, 422);
  console.error("[scanevent-form] unexpected answer", kind, lang, html.slice(0, 200));
  return reply({ ok: false, message: "server" }, 502);
}
