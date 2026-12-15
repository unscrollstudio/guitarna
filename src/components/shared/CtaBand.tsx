import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "@/components/ui/icons";
import { Waveform } from "@/components/motifs/Waveform";

export function CtaBand({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <section className="grain relative overflow-hidden bg-forest-950 py-16 md:py-20">
      <div aria-hidden className="absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-25">
        <Waveform animate={false} className="h-24" strokeWidth={1.5} />
      </div>
      <div className="container-x relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[clamp(1.75rem,3.2vw,2.75rem)] font-black leading-tight tracking-[-0.02em]">{title}</p>
          <p className="mt-2 max-w-xl text-mist">{text}</p>
        </div>
        <Link href={href} className="btn btn-primary shrink-0">
          {cta} <ArrowIcon size={18} className="flip-rtl" />
        </Link>
      </div>
    </section>
  );
}
