"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { BrandMark } from "./BrandMark";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { mainNav, navHref } from "./navItems";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { SixStrings } from "@/components/motifs/SixStrings";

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
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-4">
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

          <div className="flex items-center gap-2">
            <LocaleSwitcher className="hidden md:block" />
            <Link href="/register" className="btn btn-primary btn-sm hidden sm:inline-flex">
              {t("common.registerFree")}
            </Link>
            <button
              ref={menuBtn}
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 text-white lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={dialogRef}
            id="mobile-menu"
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.menu")}
            className="fixed inset-0 z-40 overflow-y-auto bg-forest-950 pt-[var(--header-h)] lg:hidden"
            initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-60">
              <SixStrings />
            </div>
            <div className="container-x relative flex min-h-full flex-col justify-between gap-10 py-8">
              <nav aria-label={t("nav.mainNav")}>
                <ul className="flex flex-col">
                  {[...mainNav, "contact" as const].map((k, i) => (
                    <motion.li
                      key={k}
                      initial={reduce ? false : { opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="border-b border-forest-700/80"
                    >
                      <Link
                        href={navHref[k]}
                        aria-current={isActive(navHref[k]) ? "page" : undefined}
                        className="display flex items-center justify-between py-3.5 text-[clamp(2rem,9vw,3.25rem)] font-light"
                      >
                        <span className={isActive(navHref[k]) ? "font-black text-emerald-300" : undefined}>{t(`nav.${k}`)}</span>
                        <span aria-hidden className="text-base font-medium text-mist tabular">0{i + 1}</span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link href="/register" className="btn btn-primary">{t("common.registerFree")}</Link>
                  <Link href="/exhibit" className="btn btn-outline">{t("common.becomeExhibitor")}</Link>
                </div>
                <LocaleSwitcher large />
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
