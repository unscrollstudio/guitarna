"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import type { z } from "zod";
import { visitorSchema, AGE_RANGES, PROFILES, DAY_IDS, MASTERCLASS_IDS } from "@/lib/forms/schemas";
import { wilayas, OUTSIDE_ALGERIA } from "@/content/wilayas";
import { days } from "@/content/event";
import { TextField, SelectField, ChipGroup, Chip, CheckboxRow, useErrorText } from "./fields";
import { Honeypot, ConsentLabel, SubmitRow } from "./FormBits";
import { useFormFlow } from "./useFormFlow";
import { VisitorPass, type PassContact } from "./VisitorPass";

type In = z.input<typeof visitorSchema>;
type Out = z.output<typeof visitorSchema>;

export function VisitorForm() {
  const t = useTranslations("forms");
  const td = useTranslations("days");
  const locale = useLocale();
  const err = useErrorText();
  const [hp, setHp] = useState("");
  const [passData, setPassData] = useState<{ name: string; days: string[]; contact: PassContact } | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitted },
  } = useForm<In, unknown, Out>({
    resolver: zodResolver(visitorSchema),
    defaultValues: { days: [], masterclasses: [], consent: false },
    mode: "onTouched",
  });
  const { status, setStatus, resultId, run } = useFormFlow<"visitor", In>("visitor", setError);

  const onSubmit = async (data: Out) => {
    const id = await run(data, hp);
    if (id) setPassData({ name: `${data.firstName} ${data.lastName}`, days: data.days,
      contact: { firstName: data.firstName, lastName: data.lastName, email: data.email, phone: data.phone } });
  };

  if (status === "success" && resultId && passData) {
    return (
      <VisitorPass
        id={resultId}
        name={passData.name}
        dayIds={passData.days}
        contact={passData.contact}
        onReset={() => {
          reset();
          setPassData(null);
          setStatus("idle");
        }}
      />
    );
  }

  const wilayaOptions = [
    ...wilayas.map((w) => ({ value: w.code, label: `${w.code} · ${locale === "ar" ? w.ar : w.fr}` })),
    { value: OUTSIDE_ALGERIA, label: t("fields.outsideAlgeria") },
  ];
  const hasErrors = isSubmitted && Object.keys(errors).length > 0;

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="relative grid gap-6">
      <Honeypot value={hp} onChange={setHp} />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField label={t("fields.firstName")} required autoComplete="given-name" error={err(errors.firstName)} {...register("firstName")} />
        <TextField label={t("fields.lastName")} required autoComplete="family-name" error={err(errors.lastName)} {...register("lastName")} />
        <TextField label={t("fields.email")} required type="email" autoComplete="email" inputMode="email" dir="ltr" error={err(errors.email)} {...register("email")} />
        <TextField label={t("fields.phone")} required type="tel" autoComplete="tel" inputMode="tel" dir="ltr" placeholder="0661 23 45 67" error={err(errors.phone)} {...register("phone")} />
        <SelectField label={t("fields.wilaya")} required placeholder={t("select")} options={wilayaOptions} error={err(errors.wilaya)} {...register("wilaya")} />
        <SelectField label={t("fields.ageRange")} required placeholder={t("select")} options={AGE_RANGES.map((a) => ({ value: a, label: t(`ageRanges.${a}`) }))} error={err(errors.ageRange)} {...register("ageRange")} />
      </div>
      <SelectField label={t("fields.profile")} required placeholder={t("select")} options={PROFILES.map((p) => ({ value: p, label: t(`profiles.${p}`) }))} error={err(errors.profile)} {...register("profile")} />
      <ChipGroup legend={t("fields.days")} required error={err(errors.days as { message?: string })}>
        {DAY_IDS.map((d) => {
          const day = days.find((x) => x.id === d)!;
          return <Chip key={d} value={d} label={<span><span className="tabular font-black">{day.numeral}</span> · {td(`${d}.weekday`)}</span>} {...register("days")} />;
        })}
      </ChipGroup>
      <ChipGroup legend={t("fields.masterclasses")} hint={t("fields.masterclassesHint")}>
        {MASTERCLASS_IDS.map((m) => (
          <Chip key={m} value={m} label={t(`masterclassOptions.${m}`)} {...register("masterclasses")} />
        ))}
      </ChipGroup>
      <CheckboxRow label={<ConsentLabel />} error={err(errors.consent)} {...register("consent")} />
      <SubmitRow status={status} hasErrors={hasErrors} label={t("submit")} />
    </form>
  );
}
