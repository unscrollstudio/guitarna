import Image from "next/image";
import { Link } from "@/i18n/navigation";

/** Header mark: official monogram (charter: icon for small sizes) + event name as text. */
export function BrandMark({ homeLabel }: { homeLabel: string }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5 rounded-md" aria-label={`GuitarNA Expo · ${homeLabel}`}>
      <Image src="/brand/icon-on-dark.webp" alt="" width={44} height={44} priority className="size-10 md:size-11" />
      <span dir="ltr" className="flex flex-col leading-none">
        <span className="text-[1.05rem] font-extrabold tracking-[-0.02em] text-white">
          Guitar<span className="text-emerald-300">NA</span>
        </span>
        <span className="mt-1 text-[0.6rem] font-bold uppercase tracking-[0.42em] text-crimson-500 [filter:brightness(1.35)]">
          Expo
        </span>
      </span>
    </Link>
  );
}
