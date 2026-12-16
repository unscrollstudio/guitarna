"use client";
import { useEffect } from "react";
import Lenis from "lenis";

/** Fired on window each time Lenis moves the page. */
export const SMOOTH_SCROLL_EVENT = "smoothscroll";

/** Lenis smooth scrolling, skipped entirely when the user prefers reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: { offset: -80 } });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    // Lenis moves the page synchronously (anchor jumps, scrollTo) but the browser's own "scroll"
    // event only follows on its next rendering frame, which a busy WebKit can hold back. Re-broadcast
    // Lenis's scroll so position-dependent UI (the WhatsApp button) can react at once.
    const off = lenis.on("scroll", () => window.dispatchEvent(new Event(SMOOTH_SCROLL_EVENT)));
    return () => {
      off();
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);
  return null;
}
