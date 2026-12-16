import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect, ROUTES, NOT_FOUND_ROUTE, openMenu, scrollThrough, settled } from "./helpers";

/**
 * WCAG AA colour contrast (axe-core "color-contrast" rule) on the light theme:
 * every route + the 404, en + ar, at 390px (iPhone 13 project) and 1440px (desktop project).
 * Reduced motion is emulated so axe measures the final, settled colours (no half-faded reveals).
 * Also checked: the open mobile menu, and a form showing its error messages.
 */
const LOCALES = ["en", "ar"] as const;
const PROJECTS = new Set(["mobile", "desktop"]);

async function contrastViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  return results.violations.flatMap((v) =>
    v.nodes.map((n) => `${n.target.join(" ")}  →  ${n.failureSummary?.split("\n").slice(1).join(" ").trim()}`),
  );
}

for (const locale of LOCALES) {
  test.describe(`contrast (${locale})`, () => {
    test.beforeEach(async ({ page }, info) => {
      test.skip(!PROJECTS.has(info.project.name), "390 + 1440 only");
      await page.emulateMedia({ reducedMotion: "reduce" });
    });

    for (const route of [...ROUTES, NOT_FOUND_ROUTE]) {
      test(`${locale}${route || "/"} meets AA contrast`, async ({ page }) => {
        await page.goto(`/${locale}${route}`);
        await settled(page);
        await scrollThrough(page); // lazy content + the header's scrolled (frosted) state
        await settled(page);
        expect(await contrastViolations(page)).toEqual([]);
      });
    }

    test("open mobile menu meets AA contrast", async ({ page }, info) => {
      test.skip(info.project.name !== "mobile", "the burger menu exists below lg");
      await page.goto(`/${locale}/visit`);
      await settled(page);
      await openMenu(page);
      expect(await contrastViolations(page)).toEqual([]);
    });

    test("form errors meet AA contrast", async ({ page }) => {
      await page.goto(`/${locale}/register`);
      await settled(page);
      await page.locator('main form button[type="submit"]').click();
      await expect(page.locator("main form [aria-invalid='true']").first()).toBeVisible();
      expect(await contrastViolations(page)).toEqual([]);
    });
  });
}
