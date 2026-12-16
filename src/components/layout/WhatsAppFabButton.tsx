"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { WhatsAppIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { SMOOTH_SCROLL_EVENT } from "@/components/layout/SmoothScroll";

/** Buttons the floating WhatsApp button must never sit on top of. */
const AVOID = 'main .btn, main button[type="submit"]';
const MARGIN = 8; // px of breathing room around the FAB

/**
 * Floating WhatsApp button. It steps aside (fades out, not clickable, out of the tab order)
 * while a CTA or submit button passes underneath it, so it never covers one on a phone.
 * The outer span never moves: it is what we measure, so the fade can't make it flicker.
 */
export function WhatsAppFabButton({ href, label }: { href: string; label: string }) {
  const slot = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  const [aside, setAside] = useState(false);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const s = slot.current?.getBoundingClientRect();
      if (!s) return;
      const l = s.left - MARGIN, r = s.right + MARGIN, t = s.top - MARGIN, b = s.bottom + MARGIN;
      let hit = false;
      for (const el of document.querySelectorAll<HTMLElement>(AVOID)) {
        const e = el.getBoundingClientRect();
        if (e.width === 0 || e.height === 0) continue;
        if (e.left < r && e.right > l && e.top < b && e.bottom > t) {
          hit = true;
          break;
        }
      }
      setAside(hit);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    // Content changes (menus, form success panels, accordions) can move buttons without a scroll.
    const mo = new MutationObserver(schedule);
    const main = document.getElementById("main");
    if (main) mo.observe(main, { childList: true, subtree: true });
    window.addEventListener("resize", schedule);
    // Lenis jumps: check right away rather than on a frame the browser may delay.
    const now = () => {
      if (raf) cancelAnimationFrame(raf);
      check();
    };
    window.addEventListener(SMOOTH_SCROLL_EVENT, now);
    // Buttons can also move with no scroll and no DOM change: a web-font swap re-wraps text,
    // an image or the page finishes loading, an entrance animation ends. Re-check on all of these.
    const ro = new ResizeObserver(schedule);
    if (main) ro.observe(main);
    let alive = true;
    document.fonts?.ready.then(() => alive && schedule());
    window.addEventListener("load", schedule);
    document.addEventListener("animationend", schedule, true);
    document.addEventListener("transitionend", schedule, true);
    return () => {
      alive = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener(SMOOTH_SCROLL_EVENT, now);
      window.removeEventListener("load", schedule);
      document.removeEventListener("animationend", schedule, true);
      document.removeEventListener("transitionend", schedule, true);
      ro.disconnect();
      mo.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return (
    <span ref={slot} className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] end-5 z-40 size-14">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title={label}
        aria-hidden={aside || undefined}
        tabIndex={aside ? -1 : undefined}
        className={cn(
          "inline-flex size-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_14px_30px_-10px_rgb(0_107_54/0.6),0_2px_6px_-2px_rgb(10_18_14/0.25)] transition-[opacity,transform,background-color] duration-200 hover:scale-105 hover:bg-emerald-700",
          aside && "pointer-events-none scale-90 opacity-0",
        )}
      >
        <WhatsAppIcon size={28} />
      </a>
    </span>
  );
}
