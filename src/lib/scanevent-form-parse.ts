/**
 * Reads a live ScanEvent Manager form page into the shape the site draws (src/lib/scanevent-form-types.ts).
 * Used by src/lib/scanevent-forms.ts and by scripts/scanevent-forms-snapshot.ts. No network, no state.
 */
import type { SfField, SfOption, SfSchema, SfSection } from "@/lib/scanevent-form-types";

type Lang = SfSchema["lang"];

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
const text = (html: string) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\*/g, "").replace(/\s+/g, " ").trim();
const attr = (tag: string, name: string) => {
  const m = new RegExp(`\\b${name}="([^"]*)"`, "i").exec(tag);
  return m ? decode(m[1]!) : null;
};

const TYPES = new Set(["text", "email", "tel", "url", "number", "date"]);

function readGroup(chunk: string): SfField | null {
  const labelM = /<label class="form-label">([\s\S]*?)<\/label>/i.exec(chunk);
  const label = labelM ? text(labelM[1]!) : "";
  const full = /grid-column:\s*1\s*\/\s*-1/.test(chunk.slice(0, chunk.indexOf(">") + 1));

  const select = /<select\b([^>]*)>([\s\S]*?)<\/select>/i.exec(chunk);
  if (select) {
    const name = attr(select[1]!, "name");
    if (!name) return null;
    const options: SfOption[] = [];
    for (const o of select[2]!.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)) {
      const value = attr(o[1]!, "value");
      if (value) options.push({ value, label: text(o[2]!) || value });
    }
    return { kind: "field", name, label, type: "select", required: /\brequired\b/i.test(select[1]!), placeholder: null, options, full };
  }

  const area = /<textarea\b([^>]*)>/i.exec(chunk);
  if (area) {
    const name = attr(area[1]!, "name");
    if (!name) return null;
    return { kind: "field", name, label, type: "textarea", required: /\brequired\b/i.test(area[1]!), placeholder: attr(area[1]!, "placeholder"), options: [], full: true };
  }

  // Choice group: <label class="choix"><input type="radio|checkbox" name value> <span>label</span></label>
  const choices = [...chunk.matchAll(/<label class="choix">\s*<input\b([^>]*)>\s*<span>([\s\S]*?)<\/span>/gi)];
  if (choices.length) {
    const first = choices[0]![1]!;
    const type = (attr(first, "type") ?? "checkbox").toLowerCase() === "radio" ? "radio" : "checkbox";
    const name = attr(first, "name");
    if (!name) return null;
    const required = type === "radio" ? /\brequired\b/i.test(first) : /data-choix-requis="1"/.test(chunk);
    const options = choices.map((c) => ({ value: attr(c[1]!, "value") ?? "", label: text(c[2]!) })).filter((o) => o.value);
    return { kind: "field", name, label, type, required, placeholder: null, options, full: true };
  }

  const input = /<input\b([^>]*)>/i.exec(chunk);
  if (input) {
    const name = attr(input[1]!, "name");
    const type = (attr(input[1]!, "type") ?? "text").toLowerCase();
    if (!name || !TYPES.has(type)) return null; // files, hidden fields: not sent from the site
    return { kind: "field", name, label, type: type as SfField["type"], required: /\brequired\b/i.test(input[1]!), placeholder: attr(input[1]!, "placeholder"), options: [], full };
  }
  return null;
}

/** The form as the site draws it. Throws if the page isn't a Manager form. */
export function parseScanEventForm(html: string, lang: Lang): SfSchema {
  const start = html.indexOf("<form");
  const end = html.indexOf("</form>");
  if (start < 0 || end < 0) throw new Error("not a form page");
  const form = html.slice(start, end);
  const consentAt = form.indexOf('class="gdpr-consent-group"');
  const body = consentAt > 0 ? form.slice(0, consentAt) : form;

  const items: (SfField | SfSection)[] = [];
  const starts = [...body.matchAll(/<div class="(form-group|form-bloc[^"]*)"/g)];
  starts.forEach((m, i) => {
    const chunk = body.slice(m.index!, i + 1 < starts.length ? starts[i + 1]!.index! : body.length);
    if (m[1]!.startsWith("form-bloc")) {
      const h = /<h2[^>]*>([\s\S]*?)<\/h2>/i.exec(chunk);
      const p = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(chunk);
      const title = h ? text(h[1]!) : "";
      if (title || p) items.push({ kind: "section", title, text: p ? text(p[1]!) || null : null });
      return;
    }
    const f = readGroup(chunk);
    if (f && f.name !== "gdpr_consent" && f.name !== "marketing_consent") items.push(f);
  });
  if (!items.some((x) => x.kind === "field")) throw new Error("no field");

  let consent: SfSchema["consent"] = null;
  const c = /<label for="gdpr_consent">([\s\S]*?)<\/label>/i.exec(form);
  if (c) {
    const raw = c[1]!;
    const a = /<a\b([^>]*)>([\s\S]*?)<\/a>/i.exec(raw);
    consent = a
      ? { before: text(raw.slice(0, a.index)), link: { href: attr(a[1]!, "href") ?? "", label: text(a[2]!) }, after: text(raw.slice(a.index + a[0].length)) }
      : { before: text(raw), link: null, after: "" };
  }
  return { lang, items, consent };
}

