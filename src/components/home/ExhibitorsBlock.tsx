import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { venue } from "@/content/event";
import { StickerWall } from "@/components/shared/StickerWall";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SectionHead, toneClass, type Tone } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { ArrowIcon } from "@/components/ui/icons";

export async function ExhibitorsBlock({ locale, tone = "paper" }: { locale: string; tone?: Tone }) {
  const t = await getTranslations({ locale });
  return (
    <section aria-labelledby="exhibitors-title" className={cn("relative section-y", toneClass(tone))}>
      <div className="container-x">
        <SectionHead
          kicker={t("exhibitorsBlock.kicker")}
          aside={
            <Link href="/exhibitors" className="link-arrow">
              {t("exhibitorsBlock.all")} <ArrowIcon size={18} className="flip-rtl" />
            </Link>
          }
        >
          <DisplayTitle id="exhibitors-title" className="display-l" parts={[{ text: t("exhibitorsBlock.titleA") }, { text: t("exhibitorsBlock.titleB"), bold: true }]} />
        </SectionHead>

        <StickerWall locale={locale} />

        <div className="card mt-8 flex flex-col gap-6 !rounded-[1.5rem] p-6 sm:flex-row sm:items-center sm:justify-between md:p-8">
          <div className="flex items-center gap-5">
            <div className="grid size-20 shrink-0 place-items-center rounded-2xl border border-ink/[0.08] bg-white p-2">
              <Image src={venue.logo} alt="" width={56} height={72} className="h-full w-auto" />
            </div>
            <div>
              <p className="kicker">{t("exhibitorsBlock.venueLabel")}</p>
              <p className="mt-1 text-xl font-bold">{t("common.venueShort")}</p>
              <p className="text-slate">{t("common.venueCity")}</p>
            </div>
          </div>
          <Link href="/exhibit" className="btn btn-outline">
            {t("exhibitorsBlock.become")} <ArrowIcon size={18} className="flip-rtl" />
          </Link>
        </div>
      </div>
    </section>
  );
}
