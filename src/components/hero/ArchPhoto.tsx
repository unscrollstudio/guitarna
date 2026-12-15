import Image from "next/image";
import { cn } from "@/lib/cn";

/** Moorish (pointed horseshoe) arch, in objectBoundingBox units. */
export const ARCH_PATH =
  "M0.06,1 L0.06,0.5 C0.005,0.43 0.005,0.32 0.07,0.235 C0.17,0.1 0.33,0.03 0.5,0 C0.67,0.03 0.83,0.1 0.93,0.235 C0.995,0.32 0.995,0.43 0.94,0.5 L0.94,1 Z";

export function ArchPhoto({ alt, className }: { alt: string; className?: string }) {
  return (
    <div className={cn("relative aspect-[560/450] w-full", className)}>
      <svg width="0" height="0" className="absolute" aria-hidden focusable={false}>
        <defs>
          <clipPath id="arch-clip" clipPathUnits="objectBoundingBox">
            <path d={ARCH_PATH} />
          </clipPath>
        </defs>
      </svg>
      <div className="absolute inset-0" style={{ clipPath: "url(#arch-clip)" }}>
        <Image
          src="/media/hero-arch.jpg"
          alt={alt}
          fill
          priority
          fetchPriority="high"
          quality={85}
          sizes="(min-width: 1024px) 560px, (min-width: 640px) 520px, 92vw"
          className="object-cover"
          style={{ objectPosition: "80% 100%" }}
        />
        {/* Night grade: keeps the photo inside the dark stage without recolouring it heavily */}
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/55 via-transparent to-forest-900/25" />
      </div>
      {/* Thin emerald border following the arch */}
      <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden focusable={false}>
        <path d={ARCH_PATH} fill="none" stroke="#4CC38A" strokeOpacity="0.85" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
        <path
          d={ARCH_PATH}
          fill="none"
          stroke="#008744"
          strokeOpacity="0.45"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          transform="translate(-0.025 -0.03) scale(1.05 1.045)"
        />
      </svg>
    </div>
  );
}
