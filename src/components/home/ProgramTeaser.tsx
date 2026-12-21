import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getProgramDays } from "@/lib/scanevent";
import { DayCard } from "@/components/shared/DayCard";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SectionHead, toneClass, type Tone } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { ArrowIcon } from "@/components/ui/icons";

export async function ProgramTeaser({ locale, tone = "white" }: { locale: string; tone?: Tone }) {
  const t = await getTranslations({ locale });
  const days = await getProgramDays();   // ScanEvent Manager, static program as a fallback
  return (
    <section aria-labelledby="program-teaser" className={cn("relative section-y", toneClass(tone))}>
      <div className="container-x">
        <SectionHead
          kicker={t("programTeaser.kicker")}
          aside={
            <Link href="/program" className="link-arrow">
              {t("programTeaser.more")} <ArrowIcon size={18} className="flip-rtl" />
            </Link>
          }
        >
          <DisplayTitle id="program-teaser" className="display-l" parts={[{ text: t("programTeaser.titleA") }, { text: t("programTeaser.titleB"), bold: true }]} />
        </SectionHead>
        <ul className="grid gap-5 md:grid-cols-3">
          {days.map((d) => (
            <li key={d.id}>
              <DayCard day={d} locale={locale} />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-slate">{t("common.provisional")}</p>
      </div>
    </section>
  );
}
