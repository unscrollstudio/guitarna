"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { BrandMark } from "./BrandMark";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { mainNav, navHref } from "./navItems";
import { ArrowIcon, CloseIcon, MenuIcon } from "@/components/ui/icons";

const PAPER_TOP = new Set(["/program", "/privacy", "/legal"]);

export function Header() {
  const t = useTranslations();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // Pages whose top section is paper-toned: keep the bar solid so white nav text stays readable.
  const paperTop = PAPER_TOP.has(pathname);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const menuBtn = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation (adjust state during render, no effect needed)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Lock scroll, trap focus, Esc closes
  useEffect(() => {
    if (!open) return;
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    const focusables = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
      if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const first = f[0]!;
        const last = f[f.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      lenis?.start();
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed start-4 top-3 z-[100] rounded-full bg-white px-4 py-2 font-semibold text-forest-900">
        {t("nav.skip")}
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-300",
          scrolled || open || paperTop
            ? "border-b border-forest-700/70 bg-forest-900/80 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-3">
          <BrandMark homeLabel={t("nav.home")} />

          <nav aria-label={t("nav.mainNav")} className="hidden lg:block">
            <ul className="flex items-center gap-1 xl:gap-2">
              {mainNav.map((k) => (
                <li key={k}>
                  <Link
                    href={navHref[k]}
                    aria-current={isActive(navHref[k]) ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-3 py-2 text-[0.9rem] font-medium transition-colors xl:px-3.5",
                      isActive(navHref[k]) ? "text-white" : "text-mist hover:text-white",
                    )}
                  >
                    {t(`nav.${k}`)}
                    {isActive(navHref[k]) ? (
                      <span aria-hidden className="absolute inset-x-3 -bottom-0.5 h-px bg-emerald-300" />
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex min-w-0 items-center gap-1 sm:gap-2">
            {/* Phones/tablets: compact text switcher always visible next to the burger. */}
            <LocaleSwitcher variant="compact" className="lg:hidden" />
            {/* Desktop: unchanged pill switcher. */}
            <LocaleSwitcher className="hidden lg:block" />
            <Link href="/register" className="btn btn-primary btn-sm hidden sm:inline-flex">
              {t("common.registerFree")}
            </Link>
            <button
              ref={menuBtn}
              type="button"
              className="ms-1 inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-white/35 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <>
            {/* Dimmed backdrop under the bar: tap to close. */}
            <motion.div
              key="menu-backdrop"
              aria-hidden
              data-testid="menu-backdrop"
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
            />
            {/* Compact dropdown card. */}
            <motion.div
              key="menu-card"
              ref={dialogRef}
              id="mobile-menu"
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-label={t("nav.menu")}
              className="fixed inset-x-[var(--gutter)] top-[calc(var(--header-h)+0.5rem)] z-[45] max-h-[calc(100svh-var(--header-h)-1.5rem)] origin-top overflow-y-auto overscroll-contain rounded-2xl border border-forest-700 bg-forest-800 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.75)] lg:hidden"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <nav aria-label={t("nav.mainNav")} className="px-5 pt-2">
                <ul className="divide-y divide-forest-700">
                  {[...mainNav, "contact" as const].map((k) => {
                    const active = isActive(navHref[k]);
                    return (
                      <li key={k}>
                        <Link
                          href={navHref[k]}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "group flex min-h-[3.25rem] items-center justify-between gap-4 text-[1.0625rem] font-semibold transition-colors",
                            active ? "text-emerald-300" : "text-white hover:text-emerald-300",
                          )}
                        >
                          <span className="relative">
                            {t(`nav.${k}`)}
                            {active ? <span aria-hidden className="absolute -bottom-1.5 start-0 h-0.5 w-6 rounded-full bg-emerald-300" /> : null}
                          </span>
                          <ArrowIcon size={16} className={cn("flip-rtl shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5", active ? "text-emerald-300" : "text-mist")} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              <div className="flex flex-col items-stretch gap-3 border-t border-forest-700 p-5">
                <Link href="/register" className="btn btn-primary w-full justify-center">
                  {t("common.registerFree")}
                </Link>
                <Link href="/exhibit" className="link-arrow self-center py-2 text-sm font-semibold">
                  {t("common.becomeExhibitor")} <ArrowIcon size={16} className="flip-rtl" />
                </Link>
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
