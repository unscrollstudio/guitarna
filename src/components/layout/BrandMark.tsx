import Image from "next/image";
import { Link } from "@/i18n/navigation";

/** Header mark: official monogram (charter: icon for small sizes) + event name as text. */
export function BrandMark({ homeLabel }: { homeLabel: string }) {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2 rounded-md lg:gap-2.5" aria-label={`GuitarNA Expo · ${homeLabel}`}>
      <Image src="/brand/icon-on-dark.webp" alt="" width={44} height={44} priority className="size-9 lg:size-11" />
      <span dir="ltr" className="flex flex-col leading-none">
        <span className="text-[0.95rem] font-extrabold lg:text-[1.05rem] tracking-[-0.02em] text-white">
          Guitar<span className="text-emerald-300">NA</span>
        </span>
        <span className="mt-0.5 text-[0.55rem] font-bold lg:mt-1 lg:text-[0.6rem] uppercase tracking-[0.42em] text-crimson-500 [filter:brightness(1.35)]">
          Expo
        </span>
      </span>
    </Link>
  );
}
