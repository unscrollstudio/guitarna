import { getTranslations } from "next-intl/server";
import { Faq } from "@/components/shared/Faq";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { toneClass, type Tone } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

export async function FaqSection({ locale, tone = "paper" }: { locale: string; tone?: Tone }) {
  const t = await getTranslations({ locale, namespace: "faq" });
  return (
    <section aria-labelledby="faq-title" className={cn("relative section-y", toneClass(tone))}>
      <div className="container-x grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="kicker mb-6 flex items-center gap-3">
            <span aria-hidden className="inline-block h-px w-8 bg-current opacity-70" />
            {t("kicker")}
          </p>
          <DisplayTitle id="faq-title" className="display-m" parts={[{ text: t("title"), bold: true }]} />
        </div>
        <div className="lg:col-span-8">
          <Faq />
        </div>
      </div>
    </section>
  );
}
