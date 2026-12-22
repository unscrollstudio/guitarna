import { test, expect, LOCALES, messages, isBarProject, settled, FLAG_OFF_URL, openMenu } from "./helpers";
import { exhibitors, exhibitorCategories } from "../../src/content/event";

for (const locale of LOCALES) {
  const t = messages[locale];

  test.describe(`program (${locale})`, () => {
    test("renders the complete localized schedule", async ({ page }) => {
      await page.goto(`/${locale}/program`);
      await settled(page);
      const panels = page.getByRole("tabpanel", { includeHidden: true });
      const sessionIds = [
        ["s07_1", "s07_2", "s07_3", "s07_4"],
        ["s08_1", "s08_2", "s08_3", "s08_4"],
        ["s09_1", "s09_2", "s09_3", "s09_4"],
      ] as const;
      const slots = [
        ["14:00", "15:00", "19:00", "19:30"],
        ["10:00", "15:00", "19:00", "19:30"],
        ["10:00", "15:00", "19:00", "19:30"],
      ] as const;

      for (let i = 0; i < sessionIds.length; i++) {
        const panel = panels.nth(i);
        await expect(panel.locator("ol > li")).toHaveCount(4);
        for (let j = 0; j < 4; j++) {
          await expect(panel.getByText(t.sessions[sessionIds[i]![j]!], { exact: true })).toHaveCount(1);
          const time = locale === "fr" ? slots[i]![j]!.replace(":", "h") : slots[i]![j]!;
          await expect(panel.getByText(time, { exact: true })).toHaveCount(1);
        }
      }
    });

    test("day tabs below lg, three columns on desktop, keyboard works", async ({ page }, info) => {
      await page.goto(`/${locale}/program`);
      await settled(page);
      const panels = page.getByRole("tabpanel", { includeHidden: true });
      await expect(panels).toHaveCount(3);
      const tablist = page.getByRole("tablist", { name: t.programPage.dayTabs });

      if (!isBarProject(info)) {
        await expect(tablist).toBeHidden();
        for (let i = 0; i < 3; i++) await expect(panels.nth(i)).toBeVisible();
        return;
      }

      const tabs = tablist.getByRole("tab");
      await expect(tabs).toHaveCount(3);
      // Click switches content.
      for (let i = 0; i < 3; i++) {
        await tabs.nth(i).click();
        await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true");
        for (let j = 0; j < 3; j++) {
          if (j === i) await expect(panels.nth(j)).toBeVisible();
          else await expect(panels.nth(j)).toBeHidden();
        }
      }
      // Keyboard: roving tabindex, "next" arrow follows reading direction, Home/End.
      const next = locale === "ar" ? "ArrowLeft" : "ArrowRight";
      const prev = locale === "ar" ? "ArrowRight" : "ArrowLeft";
      await tabs.nth(0).click();
      await expect(tabs.nth(0)).toBeFocused();
      await expect(tabs.nth(1)).toHaveAttribute("tabindex", "-1");
      await page.keyboard.press(next);
      await expect(tabs.nth(1)).toBeFocused();
      await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
      await expect(panels.nth(1)).toBeVisible();
      await page.keyboard.press(prev);
      await expect(tabs.nth(0)).toBeFocused();
      await page.keyboard.press(prev); // wraps to the last day
      await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("Home");
      await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("End");
      await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
      // Tab moves out of the tablist into the active panel's content, not to the other tabs.
      await page.keyboard.press("Tab");
      await expect(tabs.nth(0)).not.toBeFocused();
      await expect(tabs.nth(1)).not.toBeFocused();
    });
  });

  test.describe(`exhibitors (${locale})`, () => {
    test("each filter chip filters, All resets; sticker wall + accessible list render", async ({ page }) => {
      await page.goto(`/${locale}/exhibitors`);
      await settled(page);
      const group = page.getByRole("group", { name: t.exhibitorsPage.filterLabel });
      const cards = page.locator('[role="group"] ~ ul > li');
      await expect(cards).toHaveCount(exhibitors.length);

      for (const c of exhibitorCategories) {
        const chip = group.getByRole("button", { name: t.exhibitorsPage.filters[c], exact: true });
        await chip.click();
        await expect(chip).toHaveAttribute("aria-pressed", "true");
        const expected = exhibitors.filter((e) => e.categories.includes(c));
        await expect(cards, `filter ${c}`).toHaveCount(expected.length);
        for (const e of expected) await expect(cards.getByRole("heading", { name: e.name, exact: true })).toHaveCount(1);
        await expect(group.locator('[aria-pressed="true"]')).toHaveCount(1);
      }
      const all = group.getByRole("button", { name: t.exhibitorsPage.filters.all, exact: true });
      await all.click();
      await expect(all).toHaveAttribute("aria-pressed", "true");
      await expect(cards).toHaveCount(exhibitors.length);

      // Sticker wall: visual logos + screen-reader list, all exhibitors in both.
      const srList = page.getByRole("list", { name: t.exhibitorsBlock.listLabel });
      await expect(srList.locator("li")).toHaveCount(exhibitors.length);
      for (const e of exhibitors) await expect(page.locator(`img[alt*="${e.name}"]`).first()).toBeAttached();
    });
  });

  test.describe(`faq (${locale})`, () => {
    for (const path of ["", "/visit"]) {
      test(`${path || "/"}: every item opens/closes by click and keyboard`, async ({ page }) => {
        await page.goto(`/${locale}${path}`);
        await settled(page);
        const items = t.faq.items;
        for (const it of items) {
          const btn = page.getByRole("button", { name: it.q, exact: true });
          await btn.scrollIntoViewIfNeeded();
          const panelId = (await btn.getAttribute("aria-controls"))!;
          const panel = page.locator(`[id="${panelId}"]`);
          // Normalise: make sure it starts closed.
          if ((await btn.getAttribute("aria-expanded")) === "true") await btn.click();
          await expect(btn).toHaveAttribute("aria-expanded", "false");
          await expect(panel).toBeHidden();
          // Click opens.
          await btn.click();
          await expect(btn).toHaveAttribute("aria-expanded", "true");
          await expect(panel).toBeVisible();
          await expect(panel).toHaveText(it.a);
          // Keyboard (Enter) closes, Space reopens, Enter closes again.
          await btn.focus();
          await page.keyboard.press("Enter");
          await expect(btn).toHaveAttribute("aria-expanded", "false");
          await expect(panel).toBeHidden();
          await page.keyboard.press(" ");
          await expect(btn).toHaveAttribute("aria-expanded", "true");
          await page.keyboard.press("Enter");
          await expect(btn).toHaveAttribute("aria-expanded", "false");
        }
      });
    }
  });

  test.describe(`artists flag (${locale})`, () => {
    test("ON (default build): /artists renders and is in the nav", async ({ page }, info) => {
      const res = await page.goto(`/${locale}/artists`);
      expect(res!.status()).toBe(200);
      await page.goto(`/${locale}`);
      await settled(page);
      const href = `/${locale}/artists`;
      if (isBarProject(info)) {
        const { dialog } = await openMenu(page);
        await expect(dialog.locator(`a[href="${href}"]`)).toHaveCount(1);
      } else {
        await expect(page.locator(`header.fixed nav a[href="${href}"]`)).toBeVisible();
      }
    });

    test("OFF (flag-off build): /artists is a 404 and every link to it is gone", async ({ page }, info) => {
      const res = await page.goto(`${FLAG_OFF_URL}/${locale}/artists`);
      expect(res!.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: t.notFound.title })).toBeVisible();

      for (const path of ["", "/program"]) {
        await page.goto(`${FLAG_OFF_URL}/${locale}${path}`);
        await settled(page);
        await expect(page.locator('a[href$="/artists"]'), `links to /artists on ${path || "/"}`).toHaveCount(0);
      }
      if (isBarProject(info)) {
        const { dialog } = await openMenu(page);
        await expect(dialog.locator("nav a")).toHaveCount(6);
        await expect(dialog.locator('a[href$="/artists"]')).toHaveCount(0);
      }
      const sitemap = await (await page.request.get(`${FLAG_OFF_URL}/sitemap.xml`)).text();
      expect(sitemap).not.toContain("/artists");
    });
  });
}
