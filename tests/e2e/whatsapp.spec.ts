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
          const goal = await target.evaluate((el) => {
            const r = el.getBoundingClientRect();
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const y = Math.min(max, window.scrollY + r.bottom - window.innerHeight + 8); // button's bottom edge 8px above the fold
            if (y <= 0) return 0;
            const l = (window as unknown as { __lenis?: { scrollTo(y: number, o: object): void } }).__lenis;
            if (l) l.scrollTo(y, { immediate: true, force: true });
            else window.scrollTo(0, y);
            return y;
          });
          // The scroll can land a frame or more later under load: measure from when it actually has.
          await page.waitForFunction((y) => Math.abs(window.scrollY - y) < 2, goal, { timeout: 10_000 });
          await page.waitForTimeout(350); // let the button fade if it steps aside
          // One atomic reading of both boxes. The FAB counts only while it is on screen
          // (not hidden / transparent / unclickable); it overlaps if the boxes intersect.
          const hit = await target.evaluate((el, title) => {
            const f = document.querySelector<HTMLElement>(`a[title="${title}"]`)!;
            const cs = getComputedStyle(f);
            if (cs.visibility === "hidden" || Number(cs.opacity) < 0.1 || cs.pointerEvents === "none") return false;
            const a = f.getBoundingClientRect(), b = el.getBoundingClientRect();
            return b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top;
          }, messages[locale].whatsapp.label);
          if (hit) covered.push(`${path || "/"}: "${(await target.textContent())?.trim().slice(0, 30)}"`);
        }
      }
      expect(covered).toEqual([]);
    });
  });
}
