import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "@/components/ui/icons";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { toneClass, type Tone } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

export async function AboutBrief({ locale, tone = "white" }: { locale: string; tone?: Tone }) {
  const t = await getTranslations({ locale, namespace: "aboutBrief" });
  return (
    <section aria-labelledby="about-brief" className={cn("relative overflow-hidden section-y", toneClass(tone))}>
      <div aria-hidden className="zellige pointer-events-none absolute inset-y-0 end-0 w-1/3 opacity-[0.08] [mask-image:linear-gradient(to_left,black,transparent)] rtl:[mask-image:linear-gradient(to_right,black,transparent)]" />
      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className="kicker mb-6 flex items-center gap-3">
            <span aria-hidden className="inline-block h-px w-8 bg-current opacity-70" />
            {t("kicker")}
          </p>
          <DisplayTitle
            id="about-brief"
            className="display-m !normal-case !leading-[1.05] !tracking-[-0.025em]"
            parts={[{ text: t("statementA") }, { text: t("statementB"), bold: true, accent: true }, { text: t("statementC") }]}
          />
        </div>
        <div className="flex flex-col justify-end gap-6 lg:col-span-5">
          <p className="lede">{t("body")}</p>
          <p className="border-s-2 border-emerald-500 ps-5 font-medium text-ink">{t("madeIn")}</p>
          <Link href="/about" className="link-arrow mt-2">
            {t("link")} <ArrowIcon size={18} className="flip-rtl" />
          </Link>
        </div>
      </div>
    </section>
  );
}
