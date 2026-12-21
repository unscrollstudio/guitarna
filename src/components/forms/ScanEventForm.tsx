"use client";
/**
 * A ScanEvent Manager form, drawn with the site's own fields (same principle as the ECSEL EXPO site).
 * The fields, choices, required marks, sections and consent text come from the live Manager form
 * (src/lib/scanevent-forms.ts): a change saved in the Manager shows up here without a redeploy.
 * Answers go through /api/scanevent-form/[kind] to that same Manager form.
 *
 * After sending: the confirmation set by the organiser in the Manager. Visitors get their badge in
 * the ScanEvent app (no badge or QR code on the site).
 */
import { useRef, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { ScanEventFormKind, SfField, SfResult, SfSchema } from "@/lib/scanevent-form-types";
import { TextField, TextArea, SelectField, ChipGroup, Chip, CheckboxRow } from "./fields";
import { Honeypot, ConsentLabel, SubmitRow } from "./FormBits";
import type { FlowStatus } from "./useFormFlow";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const APP_URL = "https://scanevent.net/install";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ERROR_KEYS = new Set(["required", "email", "consent", "tooLong"]);

type Values = Record<string, string | string[]>;

/** Radio chip: same look as the site's checkbox chips, one choice. */
function RadioChip({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="relative inline-flex cursor-pointer select-none items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2.5 text-sm font-semibold text-slate transition-colors hover:border-ink/30 has-[:checked]:border-emerald-700 has-[:checked]:bg-mint-100 has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-emerald-700">
      <input type="radio" className="peer sr-only" {...props} />
      <span aria-hidden className="grid size-4 place-items-center rounded-full border border-ink/30 bg-white peer-checked:border-emerald-700 peer-checked:[&>span]:opacity-100">
        <span className="size-2 rounded-full bg-emerald-700 opacity-0" />
      </span>
      {label}
    </label>
  );
}

/** Two fields per row; a field that would stand alone on its row takes the full width. */
function widths(fields: SfField[]): boolean[] {
  const full = fields.map((f) => f.full || f.type === "textarea" || f.type === "checkbox" || f.type === "radio");
  let col = 0;
  fields.forEach((_, i) => {
    if (full[i]) { col = 0; return; }
    if (col === 0 && (i + 1 >= fields.length || full[i + 1])) { full[i] = true; return; }
    col = col === 0 ? 1 : 0;
  });
  return full;
}

export function ScanEventForm({ kind, schema }: { kind: ScanEventFormKind; schema: SfSchema }) {
  const t = useTranslations("forms");
  const ts = useTranslations("scaneventForm");
  const locale = useLocale();
  const [values, setValues] = useState<Values>({});
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<FlowStatus>("idle");
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [done, setDone] = useState<{ title: string | null; message: string | null } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const fields = schema.items.filter((x): x is SfField => x.kind === "field");
  // The Manager label may already say « (facultatif) »: the site's fields add it themselves.
  const optional = new RegExp(`\\s*\\(${t("optional").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\)\\s*$`, "i");
  const label = (f: SfField) => (f.required ? f.label : f.label.replace(optional, ""));
  const errText = (k?: string) => (k ? (ERROR_KEYS.has(k) ? t(`errors.${k}` as never) : k) : undefined);

  const set = (name: string, v: string | string[]) => {
    setValues((s) => ({ ...s, [name]: v }));
    if (errors[name]) setErrors((e) => { const n = { ...e }; delete n[name]; return n; });
  };
  const toggle = (name: string, v: string, on: boolean) => {
    const cur = Array.isArray(values[name]) ? (values[name] as string[]) : [];
    set(name, on ? [...cur, v] : cur.filter((x) => x !== v));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    for (const f of fields) {
      const v = values[f.name];
      if (f.type === "checkbox") { if (f.required && !(Array.isArray(v) && v.length)) e[f.name] = "required"; continue; }
      const s = String(v ?? "").trim();
      if (f.required && !s) e[f.name] = "required";
      else if (s && f.type === "email" && !EMAIL.test(s)) e[f.name] = "email";
      else if (s.length > 3000) e[f.name] = "tooLong";
    }
    if (!consent) e.gdpr_consent = "consent";
    return e;
  };

  const focusFirst = (e: Record<string, string>) => {
    requestAnimationFrame(() => {
      const first = Object.keys(e)[0];
      const el = first ? formRef.current?.querySelector<HTMLElement>(`[name="${CSS.escape(first)}"]`) : null;
      el?.focus();
    });
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setServerMessage(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) { focusFirst(e); return; }
    setStatus("submitting");
    try {
      const res = await fetch(`/api/scanevent-form/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang: locale, values, consent, fax: hp }),
      });
      const r = (await res.json().catch(() => null)) as SfResult | null;
      if (res.status === 429) { setStatus("rate"); return; }
      if (r?.ok) { setDone({ title: r.title, message: r.message }); setStatus("success"); return; }
      if (r && !r.ok && r.field) { const fe = { [r.field]: r.message }; setErrors(fe); focusFirst(fe); setStatus("idle"); return; }
      if (r && !r.ok && r.message && !["server", "bad_json", "bad_payload"].includes(r.message)) setServerMessage(r.message);
      setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success" && done) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-2xl border border-mint-200 bg-mint-100 p-8">
        <span className="grid size-12 place-items-center rounded-full bg-emerald-700 text-white"><CheckIcon size={26} /></span>
        <p className="text-2xl font-black">{done.title || t("successTitle")}</p>
        <p className="whitespace-pre-line text-slate">{done.message || t("successText")}</p>
        {kind === "visitor" ? (
          <div className="mt-2 w-full rounded-2xl border border-ink/10 bg-white p-5">
            <p className="font-bold text-ink">{ts("appTitle")}</p>
            <p className="mt-1 text-sm text-slate">{ts("appText")}</p>
            <a href={APP_URL} target="_blank" rel="noopener" className="btn btn-primary mt-4">{ts("appButton")}</a>
          </div>
        ) : null}
        <button type="button" className="link-arrow" onClick={() => { setValues({}); setConsent(false); setErrors({}); setDone(null); setStatus("idle"); }}>
          {t("sendAnother")}
        </button>
      </div>
    );
  }

  // Sections split the form; fields between two sections share a two-column grid.
  const blocks: { title?: string; text?: string | null; fields: SfField[] }[] = [];
  for (const it of schema.items) {
    if (it.kind === "section") blocks.push({ title: it.title, text: it.text, fields: [] });
    else { if (!blocks.length) blocks.push({ fields: [] }); blocks[blocks.length - 1]!.fields.push(it); }
  }
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="relative grid gap-8">
      <Honeypot value={hp} onChange={setHp} />
      {blocks.map((b, bi) => {
        const full = widths(b.fields);
        return (
          <div key={bi} className="grid gap-6">
            {b.title ? (
              <div>
                <p className="kicker">{b.title}</p>
                {b.text ? <p className="mt-1.5 text-sm text-slate">{b.text}</p> : null}
              </div>
            ) : null}
            {b.fields.length ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {b.fields.map((f, i) => {
                  const cls = cn(full[i] && "sm:col-span-2");
                  const error = errText(errors[f.name]);
                  const v = values[f.name];
                  if (f.type === "textarea") {
                    return <TextArea key={f.name} className={cls} name={f.name} label={label(f)} required={f.required} error={error}
                      placeholder={f.placeholder ?? undefined} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} />;
                  }
                  if (f.type === "select") {
                    return <SelectField key={f.name} className={cls} name={f.name} label={label(f)} required={f.required} error={error}
                      placeholder={t("select")} options={f.options} onChange={(e) => set(f.name, e.target.value)} />;
                  }
                  if (f.type === "radio" || f.type === "checkbox") {
                    const chosen = Array.isArray(v) ? v : [];
                    return (
                      <ChipGroup key={f.name} className={cls} legend={label(f)} required={f.required} error={error}>
                        {f.options.map((o) => f.type === "radio"
                          ? <RadioChip key={o.value} name={f.name} value={o.value} label={o.label} checked={v === o.value} onChange={() => set(f.name, o.value)} />
                          : <Chip key={o.value} name={f.name} value={o.value} label={o.label} checked={chosen.includes(o.value)} onChange={(e) => toggle(f.name, o.value, e.target.checked)} />)}
                      </ChipGroup>
                    );
                  }
                  return <TextField key={f.name} className={cls} name={f.name} label={label(f)} required={f.required} error={error}
                    type={f.type} placeholder={f.placeholder ?? undefined} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)}
                    {...(f.type === "email" ? { autoComplete: "email", inputMode: "email" as const, dir: "ltr" } : {})}
                    {...(f.type === "tel" ? { autoComplete: "tel", inputMode: "tel" as const, dir: "ltr" } : {})} />;
                })}
              </div>
            ) : null}
          </div>
        );
      })}
      <CheckboxRow
        name="gdpr_consent"
        checked={consent}
        onChange={(e) => { setConsent(e.target.checked); if (errors.gdpr_consent) setErrors((x) => { const n = { ...x }; delete n.gdpr_consent; return n; }); }}
        error={errText(errors.gdpr_consent)}
        label={schema.consent ? (
          <>
            {schema.consent.before}{" "}
            {schema.consent.link ? <a href={schema.consent.link.href} target="_blank" rel="noopener">{schema.consent.link.label}</a> : null}
            {schema.consent.after}
          </>
        ) : <ConsentLabel />}
      />
      {serverMessage ? <p role="alert" className="text-sm font-medium text-crimson-700">{serverMessage}</p> : null}
      <SubmitRow status={status} hasErrors={hasErrors} />
    </form>
  );
}
