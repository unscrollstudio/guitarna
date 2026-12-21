import { getTranslations } from "next-intl/server";
import type { Gallery } from "@/lib/scanevent";
import { DisplayTitle } from "@/components/ui/DisplayTitle";
import { SectionHead, toneClass, type Tone } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { GalleryTabs } from "./GalleryTabs";

/**
 * Photo and video gallery, fed by the ScanEvent Manager (photos uploaded and YouTube links added there).
 * The home page only renders it when there is at least one photo or video.
 */
export async function GalleryBlock({ locale, gallery, tone = "paper" }: { locale: string; gallery: Gallery; tone?: Tone }) {
  const t = await getTranslations({ locale, namespace: "galleryBlock" });
  if (!gallery.photos.length && !gallery.videos.length) return null;

  return (
    <section aria-labelledby="gallery-title" className={cn("relative section-y", toneClass(tone))}>
      <div className="container-x">
        <SectionHead kicker={t("kicker")}>
          <DisplayTitle id="gallery-title" className="display-l" parts={[{ text: t("titleA") }, { text: t("titleB"), bold: true }]} />
        </SectionHead>
        <GalleryTabs
          photos={gallery.photos}
          videos={gallery.videos}
          labels={{
            photos: t("photos"),
            videos: t("videos"),
            tabs: t("tabs"),
            open: t("open"),
            play: t("play"),
            close: t("close"),
            previous: t("previous"),
            next: t("next"),
            photo: t("photo"),
            video: t("video"),
            more: t("more"),
          }}
        />
      </div>
    </section>
  );
}
