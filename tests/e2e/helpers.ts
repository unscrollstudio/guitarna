import { test as base, expect, type Page, type TestInfo } from "@playwright/test";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import ar from "../../messages/ar.json";

export { expect };

export const LOCALES = ["en", "fr", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const messages = { en, fr, ar } as const;
export const HTML_LANG: Record<Locale, string> = { en: "en", fr: "fr", ar: "ar-DZ" };

/** Every page of the site (locale-less). "" = home. */
export const ROUTES = ["", "/program", "/artists", "/exhibitors", "/exhibit", "/partners", "/register", "/visit", "/about", "/contact", "/privacy", "/legal"] as const;
export const NOT_FOUND_ROUTE = "/this-page-does-not-exist";

const PORT = Number(process.env.E2E_PORT ?? 3000);
/** Second production server built with features.showArtists = false. */
export const FLAG_OFF_URL = `http://localhost:${PORT + 1}`;

export const isBarProject = (info: TestInfo) => info.project.name !== "desktop"; // below lg: burger + compact switcher
export const isMobileProject = (info: TestInfo) => info.project.name === "mobile" || info.project.name === "small";

let ipCounter = 0;
/**
 * Each test gets its own client IP (x-forwarded-for), so the API's 5-per-minute rate limit
 * stays fully active without tests from other workers tripping it.
 */
export const test = base.extend<{ clientIp: string }>({
  clientIp: async ({}, provide, info) => {
    ipCounter += 1;
    await provide(`10.${info.workerIndex % 250}.${Math.floor(ipCounter / 250) % 250}.${(ipCounter % 250) + 1}`);
  },
  page: async ({ page, clientIp }, provide) => {
    await page.setExtraHTTPHeaders({ "x-forwarded-for": clientIp });
    await provide(page);
  },
});

export type Problems = { console: string[]; pageErrors: string[]; failedRequests: string[] };

/** Collects console errors, hydration warnings, uncaught errors and failed same-origin requests. */
export function watchPage(page: Page, opts: { allow404Document?: boolean } = {}): Problems {
  const p: Problems = { console: [], pageErrors: [], failedRequests: [] };
  page.on("console", (m) => {
    const text = m.text();
    if (m.type() === "error" || /hydrat|did not match|server rendered html/i.test(text)) {
      if (opts.allow404Document && /status of 404/.test(text)) return;
      p.console.push(`[${m.type()}] ${text.slice(0, 400)}`);
    }
  });
  page.on("pageerror", (e) => p.pageErrors.push(String(e).slice(0, 400)));
  page.on("requestfailed", (r) => {
    const err = r.failure()?.errorText ?? "";
    // Next.js prefetches are aborted when a page closes or navigates: not a failure.
    if (/aborted|cancelled|canceled/i.test(err)) return;
    if (isOwn(page, r.url())) p.failedRequests.push(`${r.url()} → ${err}`);
  });
  page.on("response", (r) => {
    if (!isOwn(page, r.url()) || r.status() < 400) return;
    if (opts.allow404Document && r.status() === 404 && r.request().resourceType() === "document") return;
    p.failedRequests.push(`${r.url()} → HTTP ${r.status()}`);
  });
  return p;
}

function isOwn(page: Page, url: string) {
  try {
    const base = new URL(page.url() === "about:blank" ? `http://localhost:${PORT}` : page.url());
    return new URL(url).host === base.host;
  } catch {
    return false;
  }
}

export function expectNoProblems(p: Problems) {
  expect.soft(p.pageErrors, "uncaught page errors").toEqual([]);
  expect.soft(p.console, "console errors / hydration warnings").toEqual([]);
  expect(p.failedRequests, "failed requests for our own assets").toEqual([]);
}

/** Scrolls the whole page (works with Lenis) so lazy images and in-view effects run. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const lenis = (window as unknown as { __lenis?: { scrollTo(y: number, o: { immediate: boolean; force?: boolean }): void } }).__lenis;
    const to = (y: number) => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y));
    const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      to(y);
      await new Promise((r) => setTimeout(r, 120));
    }
    to(document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 250));
    to(0);
  });
}

export type OverflowReport = { scrollWidth: number; viewport: number; widest: string | null; clipped: string[] };

/**
 * Horizontal overflow, two ways:
 * 1. the document scrolls sideways (scrollWidth > viewport), reporting the widest element;
 * 2. content runs past the screen edge but is hidden by an overflow-hidden ancestor
 *    (no sideways scroll, yet text or controls are cut off for the user).
 * Decorative (aria-hidden), screen-reader-only, marquee and horizontal-scroll-row content is ignored.
 */
export async function overflowReport(page: Page): Promise<OverflowReport> {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const describe = (el: Element) => {
      const r = el.getBoundingClientRect();
      const cls = typeof el.className === "string" ? el.className.split(/\s+/).slice(0, 4).join(".") : "";
      const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
      return `<${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${cls ? `.${cls}` : ""}> "${text}" [${Math.round(r.left)}→${Math.round(r.right)}]`;
    };
    const skip = (el: Element) => {
      for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
        if (n.getAttribute("aria-hidden") === "true") return true;
        const cls = typeof n.className === "string" ? n.className : "";
        if (/\bsr-only/.test(cls) || /\bmarquee\b/.test(cls)) return true;
        if (n !== el) {
          const ox = getComputedStyle(n).overflowX;
          if (ox === "auto" || ox === "scroll") return true; // intentional horizontal scroll rows
        }
      }
      return false;
    };
    const ownText = (el: Element) => Array.from(el.childNodes).some((c) => c.nodeType === 3 && (c.textContent ?? "").trim().length > 0);
    const interactive = /^(A|BUTTON|INPUT|SELECT|TEXTAREA|IMG|SVG)$/;

    let widest: Element | null = null;
    let widestRight = 0;
    const clipped: string[] = [];
    for (const el of Array.from(document.body.querySelectorAll("*"))) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      if (r.right > widestRight && !skip(el)) {
        widestRight = r.right;
        widest = el;
      }
      const meaningful = interactive.test(el.tagName.toUpperCase()) || ownText(el);
      if (!meaningful) continue;
      if ((r.right > vw + 1 || r.left < -1) && !skip(el)) clipped.push(describe(el));
    }
    const sw = document.documentElement.scrollWidth;
    return { scrollWidth: sw, viewport: vw, widest: sw > vw && widest ? describe(widest) : null, clipped: clipped.slice(0, 12) };
  });
}

export function expectNoOverflow(r: OverflowReport) {
  expect(r.scrollWidth, `page scrolls sideways; widest element: ${r.widest}`).toBeLessThanOrEqual(r.viewport);
  expect(r.clipped, "content cut off at the screen edge").toEqual([]);
}

/** Opens the mobile menu via the burger. */
export async function openMenu(page: Page) {
  const burger = page.locator('button[aria-controls="mobile-menu"]');
  await burger.click();
  const dialog = page.locator("#mobile-menu");
  await expect(dialog).toBeVisible();
  return { burger, dialog };
}

/** Waits until client JS has hydrated (React attaches handlers): the countdown or any client marker settles. */
export async function settled(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(300);
}
