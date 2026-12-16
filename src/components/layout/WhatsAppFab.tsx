import { getTranslations } from "next-intl/server";
import { siteConfig, waHref } from "@/config/site.config";
import { WhatsAppFabButton } from "./WhatsAppFabButton";

/** Floating WhatsApp button → organiser, with a translated pre-filled message. */
export async function WhatsAppFab({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "whatsapp" });
  return <WhatsAppFabButton href={waHref(siteConfig.whatsapp.number, t("message"))} label={t("label")} />;
}
