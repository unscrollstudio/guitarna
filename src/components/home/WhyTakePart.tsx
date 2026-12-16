import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SectionHead, toneClass, type Tone } from "@/components/ui/Section";
import { FretDot } from "@/components/ui/FretDot";
import { ArrowIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const audiences = [
  { key: "visitors", href: "/register", primary: true, n: "01" },
  { key: "exhibitors", href: "/exhibit", primary: false, n: "02" },
  { key: "sponsors", href: "/partners", primary: false, n: "03" },
] as const;

export async function WhyTakePart({ locale, tone = "white" }: { locale: string; tone?: Tone }) {
  const t = await getTranslations({ locale, namespace: "why" });
  return (
    <section aria-labelledby="why-title" className={cn("relative section-y", toneClass(tone))}>
      <div className="container-x">
        <SectionHead kicker={t("kicker")}>
          <DisplayTitle id="why-title" className="display-l" parts={[{ text: t("titleA") }, { text: t("titleB"), bold: true }]} />
        </SectionHead>
        <ul className="grid gap-5 lg:grid-cols-3">
          {audiences.map((a) => (
            <li key={a.key}>
              <article className={cn("card card-hover relative flex h-full flex-col overflow-hidden !rounded-[1.5rem] p-7 md:p-9", a.primary && "!border-mint-200 !bg-mint-100")}>
                {/* Visitors (primary): mint card with an emerald top rule */}
                {a.primary ? <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-emerald-500" /> : null}
                {a.primary ? <div aria-hidden className="spotlight -end-20 -top-20 size-72" /> : null}
                <p className="tabular relative text-sm font-bold text-slate" aria-hidden>{a.n}</p>
                <h3 className="relative mt-6 text-3xl font-black uppercase tracking-[-0.02em] rtl:normal-case rtl:tracking-normal">{t(`${a.key}.title`)}</h3>
                <p className="relative mt-3 text-lg text-slate">{t(`${a.key}.text`)}</p>
                <ul className="relative mt-7 flex flex-1 flex-col gap-3.5">
                  {(t.raw(`${a.key}.benefits`) as string[]).map((b) => (
                    <li key={b} className="flex gap-3">
                      <FretDot className="mt-2 text-emerald-500" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <Link href={a.href} className={cn("btn relative mt-9 self-start", a.primary ? "btn-primary" : "btn-outline")}>
                  {t(`${a.key}.cta`)} <ArrowIcon size={18} className="flip-rtl" />
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
