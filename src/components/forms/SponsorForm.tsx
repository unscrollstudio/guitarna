"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import type { z } from "zod";
import { sponsorSchema, INTERESTS } from "@/lib/forms/schemas";
import { TextField, TextArea, ChipGroup, Chip, CheckboxRow, useErrorText } from "./fields";
import { Honeypot, ConsentLabel, SubmitRow, SuccessPanel } from "./FormBits";
import { useFormFlow } from "./useFormFlow";

type In = z.input<typeof sponsorSchema>;
type Out = z.output<typeof sponsorSchema>;

export function SponsorForm() {
  const t = useTranslations("forms");
  const err = useErrorText();
  const [hp, setHp] = useState("");
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitted } } = useForm<In, unknown, Out>({
    resolver: zodResolver(sponsorSchema),
    defaultValues: { interest: [], consent: false },
    mode: "onTouched",
  });
  const { status, setStatus, run } = useFormFlow<"sponsor", In>("sponsor", setError);

  if (status === "success") return <SuccessPanel onReset={() => { reset(); setStatus("idle"); }} />;

  return (
    <form noValidate onSubmit={handleSubmit((d) => run(d, hp))} className="relative grid gap-6">
      <Honeypot value={hp} onChange={setHp} />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField label={t("fields.company")} required autoComplete="organization" error={err(errors.company)} {...register("company")} />
        <TextField label={t("fields.sector")} required error={err(errors.sector)} {...register("sector")} />
        <TextField label={t("fields.contactPerson")} required autoComplete="name" error={err(errors.contactName)} {...register("contactName")} />
        <TextField label={t("fields.role")} required autoComplete="organization-title" error={err(errors.role)} {...register("role")} />
        <TextField label={t("fields.phone")} required type="tel" autoComplete="tel" inputMode="tel" dir="ltr" placeholder="0661 23 45 67" error={err(errors.phone)} {...register("phone")} />
        <TextField label={t("fields.email")} required type="email" autoComplete="email" dir="ltr" error={err(errors.email)} {...register("email")} />
      </div>
      <ChipGroup legend={t("fields.interest")} required error={err(errors.interest as { message?: string })}>
        {INTERESTS.map((i) => (
          <Chip key={i} value={i} label={t(`interests.${i}`)} {...register("interest")} />
        ))}
      </ChipGroup>
      <TextArea label={t("fields.message")} error={err(errors.message)} {...register("message")} />
      <CheckboxRow label={<ConsentLabel />} error={err(errors.consent)} {...register("consent")} />
      <SubmitRow status={status} hasErrors={isSubmitted && Object.keys(errors).length > 0} />
    </form>
  );
}
