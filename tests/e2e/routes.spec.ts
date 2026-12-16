import { test, expect, LOCALES, ROUTES, NOT_FOUND_ROUTE, HTML_LANG, messages, watchPage, expectNoProblems, scrollThrough, overflowReport, expectNoOverflow, settled } from "./helpers";

/**
 * Every route × locale × viewport (projects): status, console/page errors, hydration,
 * horizontal overflow (including clipped content), images, failed requests, <html lang/dir>.
 */
for (const locale of LOCALES) {
  for (const route of [...ROUTES, NOT_FOUND_ROUTE]) {
    const is404 = route === NOT_FOUND_ROUTE;
    test(`${locale}${route || "/"} renders cleanly`, async ({ page }) => {
      const problems = watchPage(page, { allow404Document: is404 });
      const res = await page.goto(`/${locale}${route}`, { waitUntil: "domcontentloaded" });
      expect(res, "navigation response").not.toBeNull();
      expect(res!.status()).toBe(is404 ? 404 : 200);
      await settled(page);

      // <html lang dir>
      await expect(page.locator("html")).toHaveAttribute("lang", HTML_LANG[locale]);
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");

      if (is404) {
        // Our own on-brand 404, translated.
        await expect(page.getByRole("heading", { level: 1, name: messages[locale].notFound.title })).toBeVisible();
      }

      // Overflow at first paint (top of page) and after scrolling through everything.
      expectNoOverflow(await overflowReport(page));
      await scrollThrough(page);
      await settled(page);
      expectNoOverflow(await overflowReport(page));

      // Every rendered image actually loaded.
      const broken = await page.evaluate(() =>
        Array.from(document.images)
          .filter((img) => {
            const r = img.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) return false; // display:none (e.g. inactive tab panel)
            return !(img.complete && img.naturalWidth > 0);
          })
          .map((img) => img.currentSrc || img.src),
      );
      expect(broken, "images that failed to load").toEqual([]);

      if (is404) {
        // ... with a working "home" link.
        const home = page.locator("main").getByRole("link", { name: messages[locale].notFound.back });
        await expect(home).toHaveAttribute("href", `/${locale}`);
        await home.click();
        await expect(page).toHaveURL(new RegExp(`/${locale}$`));
        await settled(page);
      }

      expectNoProblems(problems);
    });
  }
}
