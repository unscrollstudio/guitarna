import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig, telHref, waHref } from "@/config/site.config";
import { venue } from "@/content/event";
import { Waveform } from "@/components/motifs/Waveform";
import { FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, TikTokIcon, WhatsAppIcon } from "@/components/ui/icons";
import { mainNav, navHref } from "./navItems";

const socialIcon = { instagram: InstagramIcon, tiktok: TikTokIcon, facebook: FacebookIcon } as const;

export async function Footer({ locale }: { locale: string }) {
  const t = await getTranslations({ locale });
  const { organiser, partnerships } = siteConfig.contacts;
  const socials = siteConfig.socials.filter((s) => s.url);

  // The one dark anchor of the light site: charcoal footer, dark-scope tokens (mist, emerald-300) inside.
  return (
    <footer className="on-dark grain relative overflow-hidden bg-forest-900 pt-20 text-white">
      <div className="container-x">
        <div className="grid gap-12 border-b border-forest-700 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Image
              src="/brand/logo-on-dark.svg"
              alt="GuitarNA Expo"
              width={180}
              height={178}
              className="h-auto w-[150px] md:w-[180px]"
            />
            <p className="mt-6 max-w-xs text-mist">{t("footer.tagline")}</p>
            <p className="kicker mt-6">{t("common.dateRangeLong")} · {t("common.venueCity")}</p>
          </div>

          <nav aria-label={t("nav.footerNav")} className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
            <div>
              <h2 className="kicker mb-4">{t("footer.explore")}</h2>
              <ul className="space-y-2.5">
                {mainNav.map((k) => (
                  <li key={k}>
                    <Link href={navHref[k]} className="text-mist hover:text-white">{t(`nav.${k}`)}</Link>
                  </li>
                ))}
                <li><Link href="/contact" className="text-mist hover:text-white">{t("nav.contact")}</Link></li>
              </ul>
            </div>
            <div>
              <h2 className="kicker mb-4">{t("footer.takePart")}</h2>
              <ul className="space-y-2.5">
                <li><Link href="/register" className="text-mist hover:text-white">{t("common.registerFree")}</Link></li>
                <li><Link href="/exhibit" className="text-mist hover:text-white">{t("common.becomeExhibitor")}</Link></li>
                <li><Link href="/partners" className="text-mist hover:text-white">{t("common.partnerWithUs")}</Link></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h2 className="kicker mb-4">{t("footer.follow")}</h2>
              <ul className="space-y-2.5">
                {socials.map((s) => {
                  const Icon = socialIcon[s.id];
                  return (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-mist hover:text-white" aria-label={`${s.label} ${t("common.opensNewTab")}`}>
                        <Icon size={18} />
                        <span dir="ltr">{s.handle}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>

          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1">
            {[
              { title: t("footer.organisation"), c: organiser, wa: siteConfig.whatsapp.number },
              { title: t("footer.partnerships"), c: partnerships, wa: partnerships.whatsapp },
            ].map(({ title, c, wa }) => (
              <div key={title}>
                <h2 className="kicker mb-3">{title}</h2>
                <p className="font-semibold">{c.name}</p>
                <ul className="mt-2 space-y-1.5 text-sm text-mist">
                  <li>
                    <a href={telHref(c.phone)} className="inline-flex items-center gap-2 hover:text-white">
                      <PhoneIcon size={16} /> <span dir="ltr" className="tabular">{c.phone}</span>
                    </a>
                  </li>
                  <li>
                    <a href={waHref(wa)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">
                      <WhatsAppIcon size={16} /> {t("common.whatsapp")}
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${c.email}`} className="inline-flex items-center gap-2 break-all hover:text-white">
                      <MailIcon size={16} /> {c.email}
                    </a>
                  </li>
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-start gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Image src={venue.logo} alt="" width={40} height={51} className="h-12 w-auto" />
            <div className="text-sm">
              <p className="kicker">{t("footer.venue")}</p>
              <p className="text-mist">{t("common.venueShort")}</p>
            </div>
          </div>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-mist">
            <li><Link href="/privacy" className="hover:text-white">{t("footer.privacy")}</Link></li>
            <li><Link href="/legal" className="hover:text-white">{t("footer.legal")}</Link></li>
          </ul>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none text-emerald-300 opacity-70">
        <Waveform className="h-16 md:h-24" strokeWidth={1.5} />
      </div>

      <div className="container-x flex flex-col gap-2 border-t border-forest-700 py-6 text-xs text-mist sm:flex-row sm:justify-between">
        <p>{t("footer.rights")}</p>
        <p>
          {t("footer.developedBy")}{" "}
          {siteConfig.credits.url ? (
            <a href={siteConfig.credits.url} target="_blank" rel="noopener noreferrer" className="font-bold text-white hover:text-emerald-300">
              {siteConfig.credits.name}
            </a>
          ) : (
            <strong className="text-white">{siteConfig.credits.name}</strong>
          )}
        </p>
      </div>
    </footer>
  );
}
