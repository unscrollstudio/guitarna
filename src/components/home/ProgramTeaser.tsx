import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { days } from "@/content/event";
import { DayCard } from "@/components/shared/DayCard";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SectionHead } from "@/components/ui/Section";
import { ArrowIcon } from "@/components/ui/icons";

export async function ProgramTeaser({ locale }: { locale: string }) {
  const t = await getTranslations({ locale });
  return (
    <section aria-labelledby="program-teaser" className="grain relative bg-forest-900 section-y">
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
        <p className="mt-6 text-sm text-mist">{t("common.provisional")}</p>
      </div>
    </section>
  );
}
