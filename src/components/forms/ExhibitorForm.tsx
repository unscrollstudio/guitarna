"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import type { z } from "zod";
import { exhibitorSchema, ACTIVITIES } from "@/lib/forms/schemas";
import { wilayas, OUTSIDE_ALGERIA } from "@/content/wilayas";
import { TextField, TextArea, SelectField, ChipGroup, Chip, CheckboxRow, useErrorText } from "./fields";
import { Honeypot, ConsentLabel, SubmitRow, SuccessPanel } from "./FormBits";
import { useFormFlow } from "./useFormFlow";

type In = z.input<typeof exhibitorSchema>;
type Out = z.output<typeof exhibitorSchema>;

export function ExhibitorForm() {
  const t = useTranslations("forms");
  const locale = useLocale();
  const err = useErrorText();
  const [hp, setHp] = useState("");
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitted } } = useForm<In, unknown, Out>({
    resolver: zodResolver(exhibitorSchema),
    defaultValues: { standPower: false, standTable: false, consent: false },
    mode: "onTouched",
  });
  const { status, setStatus, run } = useFormFlow<"exhibitor", In>("exhibitor", setError);

  if (status === "success") return <SuccessPanel onReset={() => { reset(); setStatus("idle"); }} />;

  const wilayaOptions = [
    ...wilayas.map((w) => ({ value: w.code, label: `${w.code} · ${locale === "ar" ? w.ar : w.fr}` })),
    { value: OUTSIDE_ALGERIA, label: t("fields.outsideAlgeria") },
  ];

  return (
    <form noValidate onSubmit={handleSubmit((d) => run(d, hp))} className="relative grid gap-6">
      <Honeypot value={hp} onChange={setHp} />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField label={t("fields.company")} required autoComplete="organization" error={err(errors.company)} {...register("company")} />
        <SelectField label={t("fields.activity")} required placeholder={t("select")} options={ACTIVITIES.map((a) => ({ value: a, label: t(`activities.${a}`) }))} error={err(errors.activity)} {...register("activity")} />
        <TextField label={t("fields.contactPerson")} required autoComplete="name" error={err(errors.contactName)} {...register("contactName")} />
        <TextField label={t("fields.phoneWhatsapp")} required type="tel" autoComplete="tel" inputMode="tel" dir="ltr" placeholder="0661 23 45 67" error={err(errors.phone)} {...register("phone")} />
        <TextField label={t("fields.email")} required type="email" autoComplete="email" dir="ltr" error={err(errors.email)} {...register("email")} />
        <SelectField label={t("fields.wilaya")} required placeholder={t("select")} options={wilayaOptions} error={err(errors.wilaya)} {...register("wilaya")} />
      </div>
      <TextField label={t("fields.website")} dir="ltr" placeholder="https:// · @" error={err(errors.website)} {...register("website")} />
      <TextArea label={t("fields.exhibits")} required error={err(errors.exhibits)} {...register("exhibits")} />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField label={t("fields.standSize")} hint={t("fields.standSizeHint")} error={err(errors.standSize)} {...register("standSize")} />
        <ChipGroup legend={t("fields.standNeeds")}>
          <Chip label={t("fields.standPower")} {...register("standPower")} />
          <Chip label={t("fields.standTable")} {...register("standTable")} />
        </ChipGroup>
      </div>
      <TextArea label={t("fields.message")} error={err(errors.message)} {...register("message")} />
      <CheckboxRow label={<ConsentLabel />} error={err(errors.consent)} {...register("consent")} />
      <SubmitRow status={status} hasErrors={isSubmitted && Object.keys(errors).length > 0} />
    </form>
  );
}
