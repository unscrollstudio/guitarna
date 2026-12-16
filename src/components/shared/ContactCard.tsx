import { getTranslations } from "next-intl/server";
import { telHref, waHref } from "@/config/site.config";
import { MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export async function ContactCard({
  locale,
  title,
  name,
  role,
  phone,
  whatsapp,
  email,
  className,
}: {
  locale: string;
  title: string;
  name: string;
  role?: string;
  phone: string;
  whatsapp: string;
  email: string;
  className?: string;
}) {
  const t = await getTranslations({ locale, namespace: "common" });
  const row = "flex items-center gap-3 rounded-xl border border-mint-200 bg-white px-4 py-3 text-sm font-semibold text-ink transition-colors hover:border-emerald-500";
  return (
    <div className={cn("card relative overflow-hidden !border-mint-200 !bg-mint-100 p-6 md:p-8", className)}>
      <div aria-hidden className="absolute inset-y-0 start-0 w-1 bg-emerald-500" />
      <p className="kicker">{title}</p>
      <p className="mt-4 text-2xl font-black tracking-tight">{name}</p>
      {role ? <p className="mt-1 text-slate">{role}</p> : null}
      <div className="mt-6 grid gap-2.5">
        <a href={telHref(phone)} className={row}>
          <PhoneIcon size={18} className="text-emerald-700" />
          <span className="text-slate">{t("call")}</span>
          <span dir="ltr" className="tabular ms-auto">{phone}</span>
        </a>
        <a href={waHref(whatsapp)} target="_blank" rel="noopener noreferrer" className={row}>
          <WhatsAppIcon size={18} className="text-emerald-700" />
          <span className="text-slate">{t("whatsapp")}</span>
          <span dir="ltr" className="tabular ms-auto">{phone}</span>
        </a>
        <a href={`mailto:${email}`} className={row}>
          <MailIcon size={18} className="shrink-0 text-emerald-700" />
          <span className="truncate ms-auto" dir="ltr">{email}</span>
        </a>
      </div>
    </div>
  );
}
