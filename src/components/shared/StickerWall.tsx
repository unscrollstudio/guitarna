import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { LogoSurface } from "@/content/event";
import { getExhibitors } from "@/lib/scanevent-companies";
import { TypesetName } from "@/components/shared/TypesetName";
import { cn } from "@/lib/cn";

const surface: Record<LogoSurface, string> = {
  black: "bg-black",
  white: "bg-white",
  cream: "bg-[#f1e7d3]",
  forest: "bg-forest-900",
};

/** Deterministic rotation in [-4°, 4°] from the exhibitor id. */
function rotationFor(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (((h >>> 0) % 801) / 100 - 4).toFixed(2);
}

/**
 * Exhibitor logos as white die-cut stickers on a dark flight-case (a physical object: it keeps
 * its own dark colour as a rounded forest-800 panel inside the light section).
 * Each logo sits on an inner print field that matches its own file background,
 * so no logo is altered. The visual wall is decorative; an accessible list follows.
 */
export async function StickerWall({ locale, className }: { locale: string; className?: string }) {
  const t = await getTranslations({ locale });
  const exhibitors = await getExhibitors(locale);
  return (
    <div className={className}>
      <div
        aria-hidden
        className="on-dark relative overflow-hidden rounded-[1.75rem] border border-forest-700 bg-forest-800 p-6 text-white shadow-[inset_0_0_0_6px_rgb(10_18_14),inset_0_0_0_7px_rgb(255_255_255/0.05),0_30px_60px_-30px_rgb(10_18_14/0.55)] sm:p-10"
      >
        {/* flight-case texture + corners */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1.3px)] [background-size:9px_9px]" />
        {["start-3 top-3", "end-3 top-3", "start-3 bottom-3", "end-3 bottom-3"].map((p) => (
          <span key={p} className={`pointer-events-none absolute ${p} size-9 rounded-lg border border-white/10 bg-forest-700`}>
            <span className="absolute inset-0 m-auto size-1.5 rounded-full bg-white/20" />
          </span>
        ))}
        <p className="pointer-events-none absolute bottom-4 end-16 hidden select-none text-[0.6rem] font-black uppercase tracking-[0.4em] text-white/10 sm:block" dir="ltr">
          GuitarNA Expo · Fragile · Alger 2027
        </p>

        <ul className="relative flex flex-wrap justify-center gap-x-4 gap-y-6 sm:gap-x-8 sm:gap-y-8">
          {exhibitors.map((ex) => (
            <li key={ex.id} className="group flex w-[calc(50%-0.5rem)] flex-col items-center sm:w-[calc(33.333%-1.4rem)] lg:w-[calc(20%-1.6rem)]">
              <div
                className="w-full max-w-[13rem] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [transform:rotate(var(--r))] group-hover:[transform:rotate(0deg)_scale(1.05)]"
                style={{ ["--r" as string]: `${rotationFor(ex.id)}deg` }}
              >
                <div className="rounded-[1.1rem] bg-white p-2 shadow-[0_14px_24px_-10px_rgb(0_0_0/0.85),0_2px_0_rgb(0_0_0/0.25)]">
                  <div className={cn("relative aspect-[5/4] overflow-hidden rounded-[0.7rem]", surface[ex.logoSurface])}>
                    {ex.logo ? (
                      <Image src={ex.logo} alt="" fill loading="lazy" sizes="(min-width: 1024px) 200px, 45vw" className="object-contain p-2" />
                    ) : (
                      <TypesetName name={ex.name} maxRem={1.5} />
                    )}
                  </div>
                </div>
              </div>
              <p className="mt-4 max-w-[13rem] text-center text-xs leading-snug text-mist transition-all duration-300 [@media(hover:hover)]:translate-y-1 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100">
                <span className="block font-bold text-white">{ex.name}</span>
                {ex.role}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Accessible list */}
      <ul className="sr-only" aria-label={t("exhibitorsBlock.listLabel")}>
        {exhibitors.map((ex) => (
          <li key={ex.id}>
            {ex.name}: {ex.role}
          </li>
        ))}
      </ul>
    </div>
  );
}
