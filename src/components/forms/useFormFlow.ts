"use client";
import { useState } from "react";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { submitForm, FormSubmitError } from "@/lib/forms/submit";
import type { FormData, FormType } from "@/lib/forms/schemas";

export type FlowStatus = "idle" | "submitting" | "success" | "error" | "rate";

/** Shared submit flow: loading, success, error, server-side field errors → inline errors. */
export function useFormFlow<T extends FormType, V extends FieldValues>(type: T, setError: UseFormSetError<V>) {
  const [status, setStatus] = useState<FlowStatus>("idle");
  const [resultId, setResultId] = useState<string | null>(null);

  const run = async (data: FormData<T>, honeypot: string) => {
    setStatus("submitting");
    try {
      const { id } = await submitForm(type, data, honeypot);
      setResultId(id);
      setStatus("success");
      return id;
    } catch (e) {
      if (e instanceof FormSubmitError && e.kind === "validation" && e.fieldErrors) {
        for (const [k, msgs] of Object.entries(e.fieldErrors)) setError(k as Path<V>, { type: "server", message: msgs[0] });
        setStatus("idle");
      } else if (e instanceof FormSubmitError && e.kind === "rate") setStatus("rate");
      else setStatus("error");
      return null;
    }
  };

  return { status, setStatus, resultId, run };
}
