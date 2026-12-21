"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import type { GalleryPhoto, GalleryVideo } from "@/lib/scanevent";
import { cn } from "@/lib/cn";

type Labels = {
  photos: string; videos: string; tabs: string; open: string; play: string; close: string;
  previous: string; next: string; photo: string; video: string; more: string;
};

/** First rows shown; "show more" reveals the rest (keeps the home page light). */
const FIRST_PHOTOS = 8;
const FIRST_VIDEOS = 6;

type Viewer = { kind: "photo"; index: number } | { kind: "video"; index: number } | null;

function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
      lenis?.start();
    };
  }, [locked]);
}

export function GalleryTabs({ photos, videos, labels }: { photos: GalleryPhoto[]; videos: GalleryVideo[]; labels: Labels }) {
  const tabs = [
    ...(photos.length ? [{ id: "photos" as const, label: labels.photos, n: photos.length }] : []),
    ...(videos.length ? [{ id: "videos" as const, label: labels.videos, n: videos.length }] : []),
  ];
  const [active, setActive] = useState(tabs[0]?.id ?? "photos");
  const [all, setAll] = useState(false);
  const [viewer, setViewer] = useState<Viewer>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const opener = useRef<HTMLElement | null>(null);
  useScrollLock(viewer !== null);

  const close = useCallback(() => {
    setViewer(null);
    opener.current?.focus();
  }, []);
  const step = useCallback(
    (d: number) => setViewer((v) => (v && v.kind === "photo" ? { kind: "photo", index: (v.index + d + photos.length) % photos.length } : v)),
    [photos.length],
  );

  useEffect(() => {
    if (!viewer) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      const rtl = document.documentElement.dir === "rtl";
      if (e.key === "Escape") close();
      else if (viewer.kind === "photo" && e.key === "ArrowRight") step(rtl ? -1 : 1);
      else if (viewer.kind === "photo" && e.key === "ArrowLeft") step(rtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewer, close, step]);

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (tabs.length < 2) return;
    const rtl = document.documentElement.dir === "rtl";
    const i = tabs.findIndex((t) => t.id === active);
    let j = i;
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) j = (i + 1) % tabs.length;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) j = (i - 1 + tabs.length) % tabs.length;
    else return;
    e.preventDefault();
    setActive(tabs[j]!.id);
    setAll(false);
    tabRefs.current[j]?.focus();
  };

  const open = (v: NonNullable<Viewer>, el: HTMLElement) => {
    opener.current = el;
    setViewer(v);
  };

  const shownPhotos = all ? photos : photos.slice(0, FIRST_PHOTOS);
  const shownVideos = all ? videos : videos.slice(0, FIRST_VIDEOS);
  const hidden = active === "photos" ? photos.length - shownPhotos.length : videos.length - shownVideos.length;

  return (
    <div>
      {tabs.length > 1 ? (
        <div role="tablist" aria-label={labels.tabs} className="mb-8 inline-flex gap-1 rounded-full border border-ink/10 bg-white p-1" onKeyDown={onTabKey}>
          {tabs.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`gallery-tab-${t.id}`}
              aria-selected={active === t.id}
              aria-controls={`gallery-panel-${t.id}`}
              tabIndex={active === t.id ? 0 : -1}
              onClick={() => {
                setActive(t.id);
                setAll(false);
              }}
              className={cn(
                "rounded-full px-5 py-2.5 text-sm font-bold transition-colors",
                active === t.id ? "bg-ink text-white" : "text-ink hover:bg-paper",
              )}
            >
              {t.label} <span className={cn("tabular ms-1 font-semibold", active === t.id ? "text-white/70" : "text-slate")}>{t.n}</span>
            </button>
          ))}
        </div>
      ) : null}

      {active === "photos" ? (
        <ul id="gallery-panel-photos" role={tabs.length > 1 ? "tabpanel" : undefined} aria-labelledby={tabs.length > 1 ? "gallery-tab-photos" : undefined} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {shownPhotos.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={(e) => open({ kind: "photo", index: i }, e.currentTarget)}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-ink/5 shadow-[0_14px_34px_-24px_rgb(10_18_14/0.35)]"
                aria-label={`${labels.open} · ${labels.photo} ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- already resized by the Manager (photo-mini) */}
                <img
                  src={p.mini}
                  srcSet={`${p.mini} 640w, ${p.medium} 960w`}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span aria-hidden className="absolute inset-0 bg-ink/0 transition-colors group-hover:bg-ink/10" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ul id="gallery-panel-videos" role={tabs.length > 1 ? "tabpanel" : undefined} aria-labelledby={tabs.length > 1 ? "gallery-tab-videos" : undefined} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shownVideos.map((v, i) => (
            <li key={v.id}>
              <button
                type="button"
                onClick={(e) => open({ kind: "video", index: i }, e.currentTarget)}
                className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-ink shadow-[0_14px_34px_-24px_rgb(10_18_14/0.45)]"
                aria-label={`${labels.play} · ${labels.video} ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnail */}
                <img src={v.thumbnail} alt="" loading="lazy" decoding="async" className="size-full object-cover opacity-90 transition-[transform,opacity] duration-500 group-hover:scale-[1.03] group-hover:opacity-100" />
                <span aria-hidden className="absolute inset-0 grid place-items-center">
                  <span className="grid size-16 place-items-center rounded-full bg-crimson-500 text-white shadow-lg transition-transform group-hover:scale-110">
                    <svg viewBox="0 0 24 24" className="ms-1 size-7 fill-current"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {hidden > 0 ? (
        <div className="mt-8">
          <button type="button" onClick={() => setAll(true)} className="btn btn-outline">
            {labels.more} <span className="tabular text-slate">({hidden})</span>
          </button>
        </div>
      ) : null}

      {/* The viewer is put on <body>: inside the section it stayed under the fixed header. */}
      {viewer && typeof document !== "undefined" ? createPortal(
        <div role="dialog" aria-modal="true" aria-label={viewer.kind === "photo" ? labels.photos : labels.videos} className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/90 p-4 sm:p-8" onClick={close}>
          <button type="button" onClick={close} autoFocus className="absolute end-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label={labels.close}>
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          {viewer.kind === "photo" ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- original photo from the Manager */}
              <img
                src={photos[viewer.index]!.src}
                alt={`${labels.photo} ${viewer.index + 1}`}
                className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />
              {photos.length > 1 ? (
                <>
                  <button type="button" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute start-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label={labels.previous}>
                    <svg viewBox="0 0 24 24" className="size-6 flip-rtl" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
                  </button>
                  <button type="button" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute end-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label={labels.next}>
                    <svg viewBox="0 0 24 24" className="size-6 flip-rtl" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
                  </button>
                  <p className="tabular absolute bottom-4 start-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-sm text-white rtl:translate-x-1/2" dir="ltr">
                    {viewer.index + 1} / {photos.length}
                  </p>
                </>
              ) : null}
            </>
          ) : (
            <div className="aspect-video w-full max-w-5xl overflow-hidden rounded-xl bg-black shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videos[viewer.index]!.youtubeId}?autoplay=1&rel=0`}
                title={`${labels.video} ${viewer.index + 1}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="size-full border-0"
              />
            </div>
          )}
        </div>
      , document.body) : null}
    </div>
  );
}
