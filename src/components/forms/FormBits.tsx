"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HONEYPOT } from "@/lib/forms/schemas";
import type { FlowStatus } from "./useFormFlow";
import { CheckIcon } from "@/components/ui/icons";

/** Visually hidden trap field. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const t = useTranslations("forms");
  return (
    <div aria-hidden className="absolute -start-[10000px] top-auto h-px w-px overflow-hidden">
      <label>
        {t("honeypot")}
        <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

export function ConsentLabel() {
  const t = useTranslations("forms");
  return (
    <>
      {t.rich("consent", {
        link: (chunks) => (
          <Link href="/privacy" target="_blank">
            {chunks}
          </Link>
        ),
      })}
    </>
  );
}

export function SubmitRow({ status, hasErrors, label }: { status: FlowStatus; hasErrors: boolean; label?: string }) {
  const t = useTranslations("forms");
  const busy = status === "submitting";
  return (
    <div className="flex flex-col gap-4">
      <div aria-live="polite" role="status" className="empty:hidden">
        {hasErrors ? <p className="text-sm font-medium text-crimson-700">{t("fixErrors")}</p> : null}
        {status === "error" ? (
          <div className="rounded-xl border border-crimson-500/40 bg-crimson-500/5 p-4 text-sm">
            <p className="font-bold text-crimson-700">{t("errorTitle")}</p>
            <p className="text-slate">{t("errorText")}</p>
          </div>
        ) : null}
        {status === "rate" ? <p className="text-sm font-medium text-crimson-700">{t("rateLimited")}</p> : null}
      </div>
      <button type="submit" disabled={busy} aria-busy={busy} className="btn btn-primary self-start disabled:cursor-progress disabled:opacity-80">
        {busy ? (
          <>
            <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            {t("submitting")}
          </>
        ) : (
          label ?? t("submit")
        )}
      </button>
    </div>
  );
}

export function SuccessPanel({ onReset }: { onReset: () => void }) {
  const t = useTranslations("forms");
  return (
    <div role="status" className="flex flex-col items-start gap-4 rounded-2xl border border-mint-200 bg-mint-100 p-8">
      <span className="grid size-12 place-items-center rounded-full bg-emerald-700 text-white">
        <CheckIcon size={26} />
      </span>
      <p className="text-2xl font-black">{t("successTitle")}</p>
      <p className="text-slate">{t("successText")}</p>
      <button type="button" onClick={onReset} className="link-arrow">
        {t("sendAnother")}
      </button>
    </div>
  );
}
