import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { partners } from "@/content/event";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SectionHead, toneClass, type Tone } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

/**
 * "Our partners": ECSEL Expo's partner grid in GuitarNA's colours.
 * White rounded cards, one logo centred per card, 2 → 3 → 5 per row, gentle lift on hover.
 */
export async function PartnersBlock({ locale, tone = "paper" }: { locale: string; tone?: Tone }) {
  const t = await getTranslations({ locale, namespace: "partnersBlock" });
  if (partners.length === 0) return null;

  const titleParts = [
    ...(t("titleA") ? [{ text: t("titleA") }] : []),
    { text: t("titleB"), bold: true },
  ];

  return (
    <section aria-labelledby="partners-title" className={cn("relative section-y", toneClass(tone))}>
      <div className="container-x">
        <SectionHead kicker={t("kicker")}>
          <DisplayTitle id="partners-title" className="display-l" parts={titleParts} />
        </SectionHead>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:gap-5">
          {partners.map((p) => {
            const logo = (
              <Image
                src={p.logo}
                alt={p.name}
                width={p.width}
                height={p.height}
                sizes="(min-width: 1024px) 180px, (min-width: 640px) 28vw, 40vw"
                className={cn(
                  "h-auto w-auto object-contain transition-transform duration-300 group-hover:scale-[1.04]",
                  p.shape === "compact" ? "max-h-[42%] max-w-[62%]" : "max-h-[46%] max-w-[82%]",
                )}
              />
            );
            const card =
              "group grid aspect-[6/5] place-items-center rounded-2xl border border-ink/[0.06] bg-white p-4 shadow-[0_14px_34px_-24px_rgb(10_18_14/0.28)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-emerald-500/30 hover:shadow-[0_22px_44px_-24px_rgb(10_18_14/0.32)]";
            return (
              <li key={p.id}>
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className={card} aria-label={p.name}>
                    {logo}
                  </a>
                ) : (
                  <div className={card}>{logo}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
