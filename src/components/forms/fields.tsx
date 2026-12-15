"use client";
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import type { FieldError } from "react-hook-form";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

export const inputCls =
  "block w-full rounded-xl border border-forest-700 bg-forest-950 px-4 text-white placeholder:text-mist/60 transition-colors hover:border-forest-600 focus:border-emerald-300 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 aria-[invalid=true]:border-crimson-300";

export function useErrorText() {
  const t = useTranslations("forms.errors");
  return (err?: FieldError | { message?: string }) => {
    if (!err?.message) return undefined;
    return t.has(err.message as never) ? t(err.message as never) : t("required");
  };
}

function Label({ htmlFor, children, required, optionalLabel }: { htmlFor?: string; children: ReactNode; required?: boolean; optionalLabel?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-sm font-semibold text-white">
      {children}
      {required ? <span aria-hidden className="ms-1 text-emerald-300">*</span> : optionalLabel ? <span className="ms-1.5 font-normal text-mist">({optionalLabel})</span> : null}
    </label>
  );
}

export function ErrorText({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm font-medium text-crimson-300">
      <span aria-hidden>!</span>
      {text}
    </p>
  );
}

type Common = { label: string; error?: string; hint?: string; required?: boolean; className?: string };

export function TextField({ label, error, hint, required, className, ...props }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const t = useTranslations("forms");
  const describedBy = [hint ? `${id}-h` : null, error ? `${id}-e` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <Label htmlFor={id} required={required} optionalLabel={required ? undefined : t("optional")}>{label}</Label>
      <input id={id} aria-invalid={error ? true : undefined} aria-required={required || undefined} aria-describedby={describedBy} className={cn(inputCls, "h-12")} {...props} />
      {hint ? <p id={`${id}-h`} className="mt-1.5 text-xs text-mist">{hint}</p> : null}
      <ErrorText id={`${id}-e`} text={error} />
    </div>
  );
}

export function TextArea({ label, error, hint, required, className, ...props }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const t = useTranslations("forms");
  const describedBy = [hint ? `${id}-h` : null, error ? `${id}-e` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <Label htmlFor={id} required={required} optionalLabel={required ? undefined : t("optional")}>{label}</Label>
      <textarea id={id} rows={4} aria-invalid={error ? true : undefined} aria-required={required || undefined} aria-describedby={describedBy} className={cn(inputCls, "min-h-28 py-3")} {...props} />
      {hint ? <p id={`${id}-h`} className="mt-1.5 text-xs text-mist">{hint}</p> : null}
      <ErrorText id={`${id}-e`} text={error} />
    </div>
  );
}

export function SelectField({
  label,
  error,
  required,
  className,
  options,
  placeholder,
  ...props
}: Common & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[]; placeholder: string }) {
  const id = useId();
  return (
    <div className={className}>
      <Label htmlFor={id} required={required}>{label}</Label>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          aria-describedby={error ? `${id}-e` : undefined}
          className={cn(inputCls, "h-12 appearance-none pe-10")}
          defaultValue=""
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <svg aria-hidden className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-mist" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </div>
      <ErrorText id={`${id}-e`} text={error} />
    </div>
  );
}

/** Fieldset of checkbox chips (multi-select). */
export function ChipGroup({
  legend,
  error,
  required,
  hint,
  children,
  className,
}: {
  legend: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  const t = useTranslations("forms");
  return (
    <fieldset className={className} aria-describedby={[hint ? `${id}-h` : null, error ? `${id}-e` : null].filter(Boolean).join(" ") || undefined} aria-invalid={error ? true : undefined}>
      <legend className="mb-2 text-sm font-semibold text-white">
        {legend}
        {required ? <span aria-hidden className="ms-1 text-emerald-300">*</span> : <span className="ms-1.5 font-normal text-mist">({t("optional")})</span>}
      </legend>
      {hint ? <p id={`${id}-h`} className="-mt-1 mb-3 text-xs text-mist">{hint}</p> : null}
      <div className="flex flex-wrap gap-2">{children}</div>
      <ErrorText id={`${id}-e`} text={error} />
    </fieldset>
  );
}

export function Chip({ label, ...props }: { label: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="relative inline-flex cursor-pointer select-none items-center gap-2 rounded-full border border-forest-700 bg-forest-950 px-4 py-2.5 text-sm font-semibold text-mist transition-colors hover:border-forest-600 has-[:checked]:border-emerald-300 has-[:checked]:bg-emerald-300/10 has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-emerald-300">
      <input type="checkbox" className="peer sr-only" {...props} />
      <span aria-hidden className="grid size-4 place-items-center rounded-[5px] border border-mist/60 peer-checked:border-emerald-300 peer-checked:bg-emerald-300 peer-checked:[&>svg]:opacity-100">
        <svg className="size-3 text-forest-900 opacity-0" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="m2.5 6.5 2.2 2.2L9.5 3.8" />
        </svg>
      </span>
      {label}
    </label>
  );
}

export function CheckboxRow({ label, error, ...props }: { label: ReactNode; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-e` : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-emerald-500"
          {...props}
        />
        <label htmlFor={id} className="text-sm leading-relaxed text-mist [&_a]:font-semibold [&_a]:text-emerald-300 [&_a]:underline">
          {label}
        </label>
      </div>
      <ErrorText id={`${id}-e`} text={error} />
    </div>
  );
}
