import { getTranslations } from "next-intl/server";
import { siteConfig, waHref } from "@/config/site.config";
import { WhatsAppIcon } from "@/components/ui/icons";

export async function WhatsAppFab({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "whatsapp" });
  return (
    <a
      href={waHref(siteConfig.whatsapp.number, t("message"))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("label")}
      title={t("label")}
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] end-5 z-40 inline-flex size-14 items-center justify-center rounded-full bg-forest-800 text-emerald-300 shadow-[0_12px_32px_-8px_rgb(0_0_0/0.6),0_0_0_1px_rgb(76_195_138/0.35)] transition-transform duration-300 hover:scale-105 hover:text-white"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
