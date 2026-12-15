import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { OutOfTune } from "@/components/shared/OutOfTune";
import { ArrowIcon } from "@/components/ui/icons";

export default async function LocaleNotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="grain relative flex min-h-[80svh] overflow-hidden items-center bg-forest-900 pt-[var(--header-h)]">
      <div aria-hidden className="spotlight -top-20 start-1/2 h-[480px] w-[640px] -translate-x-1/2" />
      <div className="container-x relative py-20">
        <p className="kicker">{t("kicker")}</p>
        <h1 className="display display-l mt-5 max-w-3xl">{t("title")}</h1>
        <p className="lede mt-5 max-w-xl">{t("text")}</p>
        <div className="mt-10">
          <OutOfTune />
        </div>
        <Link href="/" className="btn btn-primary mt-10">
          {t("back")} <ArrowIcon size={18} className="flip-rtl" />
        </Link>
      </div>
    </section>
  );
}
