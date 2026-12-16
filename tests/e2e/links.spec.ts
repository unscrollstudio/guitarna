import { test, expect, LOCALES, ROUTES, settled } from "./helpers";
import { siteConfig } from "../../src/config/site.config";

/**
 * Link crawl: every <a href> on every page, per locale. Internal links must carry a locale prefix
 * and return 200; in-page anchors must point at an existing id; external links must be one of the
 * known kinds. Desktop project only (mobile menu links are covered by header.spec).
 */
const EXTERNAL_OK: RegExp[] = [
  /^https:\/\/wa\.me\/\d{9,15}(\?text=[^\s]+)?$/,
  /^tel:\+\d{9,15}$/,
  /^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}$/i,
  /^https:\/\/(www\.)?instagram\.com\/[\w.]+\/?$/,
  /^https:\/\/(www\.)?tiktok\.com\/@[\w.]+\/?$/,
  /^https:\/\/(www\.)?facebook\.com\/[\w.\-]+\/?$/,
  /^https:\/\/(www\.)?google\.[a-z.]+\/maps(\/|\?)\S+$/,
  /^https:\/\/maps\.app\.goo\.gl\/\S+$/,
  /^https:\/\/calendar\.google\.com\/calendar\/render\?\S+$/,
  /^https?:\/\/[\w.-]+\.[a-z]{2,}(\/\S*)?$/i, // exhibitor / studio websites (validated as URLs)
];

test.describe("link crawl", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "crawl once"));

  for (const locale of LOCALES) {
    test(`${locale}: every link is valid`, async ({ page, request }) => {
      test.setTimeout(240_000);
      const internal = new Map<string, string>(); // url → found on
      const anchors = new Map<string, Set<string>>(); // page path → ids referenced as "#id"
      const bad: string[] = [];

      for (const route of ROUTES) {
        const path = `/${locale}${route}`;
        await page.goto(path);
        await settled(page);
        const links = await page.locator("a").evaluateAll((as) => as.map((a) => ({ href: a.getAttribute("href"), text: (a.textContent ?? "").trim().slice(0, 40) })));
        const ids = new Set(await page.locator("[id]").evaluateAll((els) => els.map((e) => e.id)));

        for (const { href, text } of links) {
          const where = `${path} "${text}"`;
          if (href === null || href.trim() === "") {
            bad.push(`${where}: empty href`);
            continue;
          }
          if (/undefined|null|TODO/i.test(href)) bad.push(`${where}: suspicious href ${href}`);
          if (href === "#") {
            bad.push(`${where}: dead "#" link`);
            continue;
          }
          if (href.startsWith("#")) {
            if (!ids.has(href.slice(1))) bad.push(`${where}: in-page anchor ${href} has no target`);
            continue;
          }
          if (href.startsWith("/")) {
            if (!/^\/(en|fr|ar)(\/|$|#|\?)/.test(href)) bad.push(`${where}: missing locale prefix → ${href}`);
            const [p, hash] = href.split("#");
            if (!internal.has(p!)) internal.set(p!, where);
            if (hash) {
              if (!anchors.has(p!)) anchors.set(p!, new Set());
              anchors.get(p!)!.add(hash);
            }
            continue;
          }
          if (!EXTERNAL_OK.some((re) => re.test(href))) bad.push(`${where}: unexpected external link ${href}`);
        }
      }

      // Every internal URL answers 200 (no redirect needed: links already carry the locale).
      for (const [url, where] of internal) {
        const r = await request.get(url, { maxRedirects: 0 });
        if (r.status() !== 200) bad.push(`${where}: ${url} → HTTP ${r.status()}`);
        const hashes = anchors.get(url);
        if (hashes && r.status() === 200) {
          const html = await r.text();
          for (const h of hashes) if (!html.includes(`id="${h}"`)) bad.push(`${where}: ${url}#${h} target missing`);
        }
      }

      expect(bad).toEqual([]);
      expect(internal.size).toBeGreaterThan(10);
    });
  }

  test("social links with an empty URL are not rendered", async ({ page }) => {
    await page.goto("/en/contact");
    await settled(page);
    for (const s of siteConfig.socials) {
      const rendered = page.locator(`a`, { hasText: s.label });
      if (!s.url) await expect(rendered, s.label).toHaveCount(0);
    }
    await expect(page.locator('a[href*="facebook.com"]')).toHaveCount(siteConfig.socials.filter((s) => s.id === "facebook" && s.url).length);
  });
});
