import { readFile } from "node:fs/promises";
import { test, expect, LOCALES, messages, isMobileProject, watchPage, expectNoProblems, settled, scrollThrough } from "./helpers";

// Event: 07 Jan 2027 13:00 → 09 Jan 2027 19:30, Africa/Algiers (UTC+1) = 12:00Z → 18:30Z.
const START_UTC = "20270107T120000Z";
const END_UTC = "20270109T183000Z";

for (const locale of LOCALES) {
  const t = messages[locale];

  test.describe(`hero (${locale})`, () => {
    test("countdown shows numbers, never NaN", async ({ page }) => {
      await page.goto(`/${locale}`);
      await settled(page);
      const cd = page.getByTestId("countdown");
      await expect(cd).toBeVisible();
      await expect(cd).not.toContainText("NaN");
      await expect(cd).not.toContainText("--"); // placeholder replaced after hydration
      await expect(cd.locator(".tabular").first()).toHaveText(/^\d{2,}$/);
    });

    test("add to calendar: Google link dates + .ics download", async ({ page }) => {
      await page.goto(`/${locale}`);
      await settled(page);
      const hero = page.locator('section[aria-labelledby="hero-title"]');
      await hero.getByRole("button", { name: t.calendar.add }).click();

      const google = hero.getByRole("link", { name: t.calendar.google });
      const href = (await google.getAttribute("href"))!;
      const url = new URL(href);
      expect(url.host).toBe("calendar.google.com");
      expect(url.searchParams.get("dates")).toBe(`${START_UTC}/${END_UTC}`);
      expect(url.searchParams.get("ctz")).toBe("Africa/Algiers");
      expect(url.searchParams.get("text")).toBe(t.calendar.eventTitle);

      const [dl] = await Promise.all([page.waitForEvent("download"), hero.getByRole("button", { name: t.calendar.ics }).click()]);
      expect(dl.suggestedFilename()).toBe("guitarna-expo-2027.ics");
      const saved = test.info().outputPath("event.ics"); // copy first: avoids Windows file locks on the temp file
      await dl.saveAs(saved);
      const ics = await readFile(saved, "utf8");
      expect(ics).toContain("BEGIN:VCALENDAR");
      expect(ics).toContain(`DTSTART:${START_UTC}`);
      expect(ics).toContain(`DTEND:${END_UTC}`);
      // RFC 5545 escaping: commas/semicolons in SUMMARY/DESCRIPTION are backslash-escaped.
      const summary = ics.split("\r\n").find((l) => l.startsWith("SUMMARY:"))!;
      expect(summary).not.toMatch(/(^|[^\\])[,;]/);
    });

    test("CTAs go to /register and /exhibit", async ({ page }) => {
      await page.goto(`/${locale}`);
      await settled(page);
      const hero = page.locator('section[aria-labelledby="hero-title"]');
      const reg = hero.getByRole("link", { name: t.common.registerFree });
      const exh = hero.getByRole("link", { name: t.common.becomeExhibitor });
      await expect(reg).toHaveAttribute("href", `/${locale}/register`);
      await expect(exh).toHaveAttribute("href", `/${locale}/exhibit`);
      // Both fully on screen (no clipping), stacked full-width below sm.
      const vw = page.viewportSize()!.width;
      for (const b of [await reg.boundingBox(), await exh.boundingBox()]) {
        expect(b!.x).toBeGreaterThanOrEqual(0);
        expect(b!.x + b!.width).toBeLessThanOrEqual(vw);
      }
      if (vw < 640) expect(Math.abs((await reg.boundingBox())!.width - (await exh.boundingBox())!.width)).toBeLessThan(1);
      await exh.click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/exhibit$`));
      await page.goBack();
      await hero.getByRole("link", { name: t.common.registerFree }).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/register$`));
    });

    test("strings: taps (mobile) / mouse sweep (desktop) throw no errors", async ({ page }, info) => {
      const problems = watchPage(page);
      await page.goto(`/${locale}`);
      await settled(page);
      await page.waitForTimeout(1200); // canvas starts on idle
      const strings = page.getByTestId("hero-strings");
      const box = (await strings.boundingBox())!;
      if (isMobileProject(info)) {
        for (const fx of [0.15, 0.4, 0.65, 0.9]) {
          await page.touchscreen.tap(box.x + box.width * fx, box.y + box.height * 0.5);
          await page.waitForTimeout(80);
        }
      } else {
        await page.mouse.move(box.x + 5, box.y - 40);
        await page.mouse.move(box.x + box.width * 0.6, box.y + box.height + 40, { steps: 30 });
        await page.mouse.move(box.x + box.width - 5, box.y - 40, { steps: 30 });
      }
      await page.waitForTimeout(400);
      expectNoProblems(problems);
    });
  });

  test.describe(`home sections (${locale})`, () => {
    test("program teaser includes the opening masterclass each day", async ({ page }) => {
      await page.goto(`/${locale}`);
      await settled(page);
      const cards = page.locator('section[aria-labelledby="program-teaser"] article');
      await expect(cards).toHaveCount(3);
      const sessionIds = ["s07_1", "s08_1", "s09_1"] as const;
      const slots = ["13:00", "10:00", "10:00"] as const;

      for (let i = 0; i < sessionIds.length; i++) {
        const card = cards.nth(i);
        const time = locale === "fr" ? slots[i]!.replace(":", "h") : slots[i]!;
        await expect(card.getByText(t.sessions[sessionIds[i]!], { exact: true })).toHaveCount(1);
        await expect(card.getByText(time, { exact: true })).toHaveCount(1);
      }
    });

    test("marquee renders; stats end on the right numbers", async ({ page }) => {
      await page.goto(`/${locale}`);
      await settled(page);
      const marquee = page.locator("section.marquee");
      await expect(marquee).toBeVisible();
      await expect(marquee.locator("li").first()).toHaveText(new RegExp(t.marquee[0]!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));

      const stats = page.locator('section[aria-labelledby="stats-title"]');
      // Three ECSEL-style cards: expected visitors (1 000+), exhibitors (validated in the Manager), edition (2nd / 2ᵉ / 2).
      // On phones the cards stack, so each number is scrolled into view (as a visitor would) to start its count-up.
      const numbers = stats.locator("span.tabular");
      const expected = ["1000", /^[1-9]\d*$/, "2"];
      await expect(numbers).toHaveCount(expected.length);
      for (let i = 0; i < expected.length; i++) {
        await numbers.nth(i).scrollIntoViewIfNeeded();
        await expect.poll(async () => (await numbers.nth(i).textContent())?.replace(/\D/g, ""), { timeout: 5_000 }).toMatch(expected[i] instanceof RegExp ? (expected[i] as RegExp) : new RegExp(`^${expected[i]}$`));
      }
      const values = await numbers.allTextContents();
      expect(values[0]).toMatch(/\+$/); // "+" stays after the visitor number
      const ordinal = t.stats.editionSuffix;
      const sup = stats.locator("sup.stat-ord");
      if (ordinal) await expect(sup).toHaveText(ordinal);
      else await expect(sup).toHaveCount(0);
      await expect(stats.locator("dt")).toHaveText([t.stats.visitors, t.stats.exhibitors, t.stats.edition]);
    });

    test("why-take-part CTAs and every 'see all' link navigate", async ({ page }) => {
      await page.goto(`/${locale}`);
      await settled(page);
      // Collect section links in <main> outside the hero (cards, "see all →", CTAs).
      const hrefs = await page.locator('main section:not([aria-labelledby="hero-title"]) a[href^="/"]').evaluateAll((as) =>
        Array.from(new Set(as.map((a) => a.getAttribute("href")!))),
      );
      expect(hrefs.length).toBeGreaterThan(5);
      for (const href of hrefs) {
        const link = page.locator(`main section:not([aria-labelledby="hero-title"]) a[href="${href}"]`).first();
        await link.scrollIntoViewIfNeeded();
        await link.click();
        await expect(page, `link ${href}`).toHaveURL(new RegExp(`${href.split("#")[0]!.replace(/\//g, "\\/")}(#.*)?$`));
        await page.goto(`/${locale}`);
        await settled(page);
      }
    });

    test("map loads only after a click", async ({ page }) => {
      await page.goto(`/${locale}`);
      await settled(page);
      await scrollThrough(page);
      await expect(page.locator("iframe")).toHaveCount(0);
      const btn = page.getByRole("button", { name: t.venue.loadMap });
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      const frame = page.locator("iframe");
      await expect(frame).toHaveCount(1);
      await expect(frame).toHaveAttribute("src", /google\.com\/maps/);
      await expect(frame).toHaveAttribute("title", t.venue.mapTitle);
    });
  });
}
