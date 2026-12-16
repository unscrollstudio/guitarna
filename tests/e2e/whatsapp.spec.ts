import { test, expect, LOCALES, messages, isBarProject, settled } from "./helpers";

// By title, not role: while it steps aside the link is aria-hidden on purpose.
const fab = (page: import("@playwright/test").Page, locale: (typeof LOCALES)[number]) =>
  page.locator(`a[title="${messages[locale].whatsapp.label}"]`);

for (const locale of LOCALES) {
  test.describe(`WhatsApp button (${locale})`, () => {
    test("visible, opens WhatsApp with a pre-filled message", async ({ page }) => {
      await page.goto(`/${locale}/privacy`); // no CTA underneath → the button is shown
      await settled(page);
      const link = fab(page, locale);
      await expect(link).toBeVisible();
      await expect(page.getByRole("link", { name: messages[locale].whatsapp.label, exact: true })).toBeVisible();
      const url = new URL((await link.getAttribute("href"))!);
      expect(url.host).toBe("wa.me");
      expect(url.pathname).toMatch(/^\/213\d{9}$/);
      expect(url.searchParams.get("text")).toBe(messages[locale].whatsapp.message);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
    });

    test("never covers a CTA or a submit button that is scrolled into view (phones/tablet)", async ({ page }, info) => {
      test.skip(!isBarProject(info), "overlap matters on small screens");
      test.setTimeout(180_000);
      const covered: string[] = [];
      for (const path of ["", "/register", "/exhibit", "/partners", "/contact", "/program", "/visit"]) {
        await page.goto(`/${locale}${path}`);
        await settled(page);
        const targets = page.locator('main a.btn:visible, main button.btn:visible, main button[type="submit"]:visible');
        const n = await targets.count();
        for (let i = 0; i < n; i++) {
          const target = targets.nth(i);
          // Reach the button the way a visitor does: scroll down until it just appears at the bottom.
          await page.evaluate(() => {
            const l = (window as unknown as { __lenis?: { scrollTo(y: number, o: object): void } }).__lenis;
            if (l) l.scrollTo(0, { immediate: true, force: true });
            else window.scrollTo(0, 0);
          });
          await target.evaluate((el) => {
            const r = el.getBoundingClientRect();
            const y = window.scrollY + r.bottom - window.innerHeight + 8; // button's bottom edge 8px above the fold
            if (y <= 0) return;
            const l = (window as unknown as { __lenis?: { scrollTo(y: number, o: object): void } }).__lenis;
            if (l) l.scrollTo(y, { immediate: true, force: true });
            else window.scrollTo(0, y);
          });
          await page.waitForTimeout(350); // let the button fade if it steps aside
          // The FAB's on-screen box, or null when it has stepped aside (hidden / transparent / not clickable).
          const overlap = await fab(page, locale).evaluate((f) => {
            const cs = getComputedStyle(f);
            if (cs.visibility === "hidden" || Number(cs.opacity) < 0.1 || cs.pointerEvents === "none") return null;
            return f.getBoundingClientRect().toJSON() as DOMRect;
          });
          if (!overlap) continue;
          const b = (await target.boundingBox())!;
          const hit = b.x < overlap.right && b.x + b.width > overlap.left && b.y < overlap.bottom && b.y + b.height > overlap.top;
          if (hit) covered.push(`${path || "/"}: "${(await target.textContent())?.trim().slice(0, 30)}"`);
        }
      }
      expect(covered).toEqual([]);
    });
  });
}
