import { test, expect, LOCALES, messages, isBarProject, openMenu, settled, overflowReport, expectNoOverflow, watchPage, expectNoProblems } from "./helpers";

const navHref = (locale: string, p: string) => `/${locale}${p}`;

test.describe("mobile bar (below lg)", () => {
  test.beforeEach(({}, info) => test.skip(!isBarProject(info), "burger + compact switcher only exist below lg"));

  for (const locale of LOCALES) {
    test(`${locale}: slim bar, compact switcher, no overflow`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await settled(page);
      const header = page.locator("header.fixed");
      expect((await header.locator(":scope > div").boundingBox())!.height).toBeCloseTo(56, 0); // bar = 3.5rem (+1px border)

      // Compact switcher visible in the bar, desktop pills hidden.
      const compact = header.locator("nav").filter({ has: page.locator('a[hreflang="en"]') }).first();
      await expect(compact).toBeVisible();
      for (const l of LOCALES) {
        const link = header.locator(`a[hreflang="${l}"]:visible`);
        await expect(link).toHaveCount(1);
        const box = (await link.boundingBox())!;
        expect(box.width, `${l} tap target width`).toBeGreaterThanOrEqual(40);
        expect(box.height, `${l} tap target height`).toBeGreaterThanOrEqual(40);
      }
      await expect(header.locator(`a[hreflang="${locale}"]:visible`)).toHaveAttribute("aria-current", "true");

      // Burger: 40px, wired to the dialog.
      const burger = page.locator('button[aria-controls="mobile-menu"]');
      const b = (await burger.boundingBox())!;
      expect(Math.round(b.width)).toBe(40);
      await expect(burger).toHaveAttribute("aria-expanded", "false");

      // RTL order: logo on the right, controls on the left.
      const logo = (await header.getByRole("link", { name: /GuitarNA Expo/ }).boundingBox())!;
      if (locale === "ar") expect(logo.x).toBeGreaterThan(b.x);
      else expect(logo.x).toBeLessThan(b.x);

      expectNoOverflow(await overflowReport(page));
    });

    test(`${locale}: dropdown card opens, traps focus, locks scroll, closes by Esc / backdrop / navigation`, async ({ page }) => {
      const problems = watchPage(page);
      await page.goto(`/${locale}/program`);
      await settled(page);
      const t = messages[locale];

      // --- open
      const { burger, dialog } = await openMenu(page);
      await expect(burger).toHaveAttribute("aria-expanded", "true");
      await expect(dialog).toHaveAttribute("role", "dialog");
      await expect(dialog).toHaveAttribute("aria-modal", "true");
      await expect(dialog).toHaveAttribute("data-lenis-prevent"); // presence is what Lenis checks

      // A card under the bar, not a full-screen takeover.
      const card = (await dialog.boundingBox())!;
      const vp = page.viewportSize()!;
      expect(card.y).toBeGreaterThanOrEqual(56);
      expect(card.width).toBeLessThan(vp.width);
      expect(card.x).toBeGreaterThan(0);

      // Contents: nav links (incl. Contact), active page marked, register button + exhibitor link; no switcher.
      const links = dialog.locator("nav a");
      const expected = ["program", "artists", "exhibitors", "partners", "visit", "about", "contact"];
      await expect(links).toHaveCount(expected.length);
      for (const [i, k] of expected.entries()) await expect(links.nth(i)).toHaveAttribute("href", navHref(locale, `/${k}`));
      await expect(dialog.locator('a[aria-current="page"]')).toHaveAttribute("href", navHref(locale, "/program"));
      await expect(dialog.getByRole("link", { name: t.common.registerFree })).toBeVisible();
      await expect(dialog.getByRole("link", { name: t.common.becomeExhibitor })).toBeVisible();
      await expect(dialog.locator("a[hreflang]")).toHaveCount(0);
      const rowH = (await links.first().boundingBox())!.height;
      expect(rowH).toBeGreaterThanOrEqual(48);

      // Scroll lock (body overflow hidden + Lenis stopped).
      expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe("hidden");

      // Focus starts inside the card and is trapped.
      await expect(links.first()).toBeFocused();
      const focusables = dialog.locator("a[href], button:not([disabled])");
      const n = await focusables.count();
      await focusables.nth(n - 1).focus();
      await page.keyboard.press("Tab");
      await expect(focusables.first()).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(focusables.nth(n - 1)).toBeFocused();

      // --- Esc closes and returns focus to the burger; scroll restored.
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(burger).toBeFocused();
      await expect(burger).toHaveAttribute("aria-expanded", "false");
      expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe("hidden");

      // --- backdrop tap closes
      await openMenu(page);
      const backdrop = page.getByTestId("menu-backdrop");
      await backdrop.click({ position: { x: 4, y: vp.height - 6 } });
      await expect(dialog).toBeHidden();

      // --- link navigates and closes
      await openMenu(page);
      await dialog.locator("nav a").nth(2).click(); // exhibitors
      await expect(page).toHaveURL(new RegExp(`/${locale}/exhibitors$`));
      await expect(dialog).toBeHidden();
      expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe("hidden");

      expectNoProblems(problems);
    });
  }

  test("open menu has no overflow at 360px in Arabic, card mirrors in RTL", async ({ page }) => {
    await page.goto("/ar");
    await settled(page);
    const { dialog } = await openMenu(page);
    const vp = page.viewportSize()!;
    const card = (await dialog.boundingBox())!;
    // Same gutter on both sides.
    expect(Math.abs(card.x - (vp.width - card.x - card.width))).toBeLessThan(2);
    expectNoOverflow(await overflowReport(page));
    // Row arrows point left in RTL (flip-rtl → scaleX(-1)).
    const transform = await dialog.locator("nav a svg").first().evaluate((el) => getComputedStyle(el).transform);
    expect(transform).toMatch(/matrix\(-1/);
  });
});

test.describe("language switcher keeps the route", () => {
  test("from /fr/program to EN then AR", async ({ page }, info) => {
    await page.goto("/fr/program");
    await settled(page);
    // Mobile bar uses the compact switcher, desktop the pills: both are the visible a[hreflang] in the header.
    const sw = (l: string) => page.locator(`header.fixed a[hreflang="${l}"]:visible`);
    await expect(sw("en")).toHaveCount(1);
    if (!isBarProject(info)) await expect(page.locator('button[aria-controls="mobile-menu"]')).toBeHidden();

    await sw("en").click();
    await expect(page).toHaveURL(/\/en\/program$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    await sw("ar").click();
    await expect(page).toHaveURL(/\/ar\/program$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar-DZ");
  });
});

test.describe("desktop header (lg+)", () => {
  test.beforeEach(({}, info) => test.skip(isBarProject(info), "desktop only"));

  test("unchanged: full nav, pill switcher, register button, 72px bar, no burger", async ({ page }) => {
    await page.goto("/en");
    await settled(page);
    const header = page.locator("header.fixed");
    expect((await header.locator(":scope > div").boundingBox())!.height).toBeCloseTo(72, 0); // bar = 4.5rem
    await expect(header.getByRole("navigation", { name: messages.en.nav.mainNav })).toBeVisible();
    await expect(header.getByRole("link", { name: messages.en.common.registerFree })).toBeVisible();
    await expect(page.locator('button[aria-controls="mobile-menu"]')).toBeHidden();
    await expect(header.locator('a[hreflang="fr"]:visible')).toHaveClass(/rounded-full/);
  });
});
