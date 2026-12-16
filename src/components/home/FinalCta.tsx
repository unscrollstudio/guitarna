import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { Waveform } from "@/components/motifs/Waveform";

export async function FinalCta({ locale }: { locale: string }) {
  const t = await getTranslations({ locale });
  return (
    <section aria-labelledby="final-cta" className="on-mint grain relative overflow-hidden py-24 md:py-36">
      <div aria-hidden className="zellige pointer-events-none absolute inset-0 opacity-[0.08] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div aria-hidden className="spotlight start-1/2 top-1/2 h-[520px] w-[min(1100px,140vw)] -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2" />
      <div className="container-x relative text-center">
        <DisplayTitle id="final-cta" className="display-xl mx-auto" parts={[{ text: t("finalCta.titleA") }, { text: t("finalCta.titleB"), bold: true, accent: true }]} />
        <div className="mx-auto my-10 max-w-3xl md:my-14">
          <Waveform className="h-14 text-emerald-500 md:h-20" strokeWidth={2.5} />
        </div>
        <p className="lede mx-auto max-w-2xl">{t("finalCta.text")}</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/register" className="btn btn-primary">{t("common.registerFree")}</Link>
          <Link href="/exhibit" className="btn btn-outline">{t("common.becomeExhibitor")}</Link>
        </div>
      </div>
    </section>
  );
}
