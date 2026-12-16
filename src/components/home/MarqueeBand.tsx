import { getTranslations } from "next-intl/server";

/** The one bold green moment of the light page: continuous ticker. Pauses on hover, reverses in RTL, static with reduced motion. */
export async function MarqueeBand({ locale }: { locale: string }) {
  const t = await getTranslations({ locale });
  const items = t.raw("marquee") as string[];
  return (
    <section aria-label={t("common.freeEntryBadge")} className="marquee relative overflow-hidden border-y border-emerald-700/40 bg-emerald-500 py-5 md:py-6">
      <div className="marquee-track flex w-max">
        <Row items={items} />
        <Row items={items} hidden />
      </div>
    </section>
  );
}

function Row({ items, hidden }: { items: string[]; hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((it, i) => (
        <li key={i} className="flex items-center whitespace-nowrap">
          <span className="px-6 text-[clamp(1.1rem,2.2vw,1.75rem)] font-black uppercase tracking-[0.02em] text-white md:px-8">{it}</span>
          <span aria-hidden className="text-lg text-white">✦</span>
        </li>
      ))}
    </ul>
  );
}
