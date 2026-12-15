"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import type { z } from "zod";
import { contactSchema } from "@/lib/forms/schemas";
import { TextField, TextArea, useErrorText } from "./fields";
import { Honeypot, SubmitRow, SuccessPanel } from "./FormBits";
import { useFormFlow } from "./useFormFlow";
import { Link } from "@/i18n/navigation";

type In = z.input<typeof contactSchema>;
type Out = z.output<typeof contactSchema>;

export function ContactForm() {
  const t = useTranslations("forms");
  const err = useErrorText();
  const [hp, setHp] = useState("");
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitted } } = useForm<In, unknown, Out>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
  });
  const { status, setStatus, run } = useFormFlow<"contact", In>("contact", setError);

  if (status === "success") return <SuccessPanel onReset={() => { reset(); setStatus("idle"); }} />;

  return (
    <form noValidate onSubmit={handleSubmit((d) => run(d, hp))} className="relative grid gap-6">
      <Honeypot value={hp} onChange={setHp} />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField label={t("fields.name")} required autoComplete="name" error={err(errors.name)} {...register("name")} />
        <TextField label={t("fields.email")} required type="email" autoComplete="email" dir="ltr" error={err(errors.email)} {...register("email")} />
      </div>
      <TextField label={t("fields.subject")} required error={err(errors.subject)} {...register("subject")} />
      <TextArea label={t("fields.message")} required rows={6} error={err(errors.message)} {...register("message")} />
      <p className="text-sm text-mist">
        {t.rich("contactPrivacy", {
          link: (chunks) => (
            <Link href="/privacy" className="font-semibold text-emerald-300 underline underline-offset-2 hover:text-white">
              {chunks}
            </Link>
          ),
        })}
      </p>
      <SubmitRow status={status} hasErrors={isSubmitted && Object.keys(errors).length > 0} />
    </form>
  );
}
