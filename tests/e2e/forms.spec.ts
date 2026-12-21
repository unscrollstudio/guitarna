import type { Page } from "@playwright/test";
import { test, expect, LOCALES, messages, settled, watchPage, expectNoProblems, type Locale } from "./helpers";
import { scanevent, scaneventFormUrl, type ScanEventFormKind } from "../../src/lib/scanevent";

type FormSpec = {
  type: "contact";
  path: string;
  /** Fills every required field with valid data. */
  fillValid: (page: Page, phone: string) => Promise<void>;
  emailField: string;
  phoneField?: string;
};

const form = (page: Page) => page.locator("form").filter({ has: page.locator('button[type="submit"]') });

// Visitor, exhibitor and partner registrations are the ScanEvent Manager forms embedded in an iframe
// (checked below, "ScanEvent registration forms"); the contact form is the only form the site still runs itself.
const FORMS: FormSpec[] = [
  {
    type: "contact",
    path: "/contact",
    emailField: "email",
    fillValid: async (page) => {
      const f = form(page);
      await f.locator('[name="name"]').fill("Karim Test");
      await f.locator('[name="email"]').fill("karim@example.com");
      await f.locator('[name="subject"]').fill("Question");
      await f.locator('[name="message"]').fill("Is there parking near the Palais?");
    },
  },
];

/** Visible inline error texts inside the form (the "!" marker stripped). */
async function errorTexts(page: Page) {
  return (await form(page).locator('p[id$="-e"]').allTextContents()).map((s) => s.replace(/^!\s*/, "").trim());
}

/** The error text attached to a field through aria-describedby. */
async function fieldError(page: Page, name: string) {
  const ids = (await form(page).locator(`[name="${name}"]`).first().getAttribute("aria-describedby")) ?? "";
  for (const id of ids.split(/\s+/).filter(Boolean)) {
    const el = page.locator(`[id="${id}"]`);
    if (id.endsWith("-e") && (await el.count())) return (await el.textContent())!.replace(/^!\s*/, "").trim();
  }
  return null;
}

async function open(page: Page, locale: Locale, path: string) {
  await page.goto(`/${locale}${path}`);
  await settled(page);
  await form(page).scrollIntoViewIfNeeded();
}

for (const locale of LOCALES) {
  const t = messages[locale];
  const errorValues = Object.values(t.forms.errors) as string[];

  for (const spec of FORMS) {
    test.describe(`${spec.type} form (${locale})`, () => {
      // Forms run on the 390px phone and on desktop (360/768 layouts are covered by the route checks).
      test.beforeEach(({}, info) => test.skip(info.project.name !== "mobile" && info.project.name !== "desktop", "forms: mobile + desktop"));

      test("empty submit → translated inline errors, focus on first invalid field, no request", async ({ page }) => {
        await open(page, locale, spec.path);
        let requests = 0;
        page.on("request", (r) => r.url().includes("/api/forms/") && requests++);
        await form(page).locator('button[type="submit"]').click();
        const errs = await errorTexts(page);
        expect(errs.length).toBeGreaterThan(1);
        for (const e of errs) expect(errorValues, `"${e}" is a ${locale} error message`).toContain(e);
        // Focus is on the first invalid field (or inside the first invalid fieldset).
        const ok = await page.evaluate(() => {
          const first = document.querySelector('form [aria-invalid="true"]');
          const a = document.activeElement;
          return !!first && !!a && (first === a || first.contains(a));
        });
        expect(ok, "first invalid field is focused").toBe(true);
        expect(requests).toBe(0);
      });

      test("invalid email (and phone) rejected; Algerian +213 and 0… phones accepted", async ({ page }) => {
        await open(page, locale, spec.path);
        await spec.fillValid(page, "0661 23 45 67");
        const f = form(page);
        await f.locator(`[name="${spec.emailField}"]`).fill("not-an-email");
        if (spec.phoneField) await f.locator(`[name="${spec.phoneField}"]`).fill("12345");
        let requests = 0;
        page.on("request", (r) => r.url().includes("/api/forms/") && requests++);
        await f.locator('button[type="submit"]').click();
        await expect.poll(() => fieldError(page, spec.emailField)).toBe(t.forms.errors.email);
        if (spec.phoneField) {
          expect(await fieldError(page, spec.phoneField)).toBe(t.forms.errors.phone);
          for (const good of ["+213 661 23 45 67", "0661234567", "+213 21 23 45 67", "021 23 45 67"]) {
            await f.locator(`[name="${spec.phoneField}"]`).fill(good);
            await f.locator(`[name="${spec.phoneField}"]`).blur();
            await expect.poll(() => fieldError(page, spec.phoneField!), `phone "${good}"`).toBeNull();
          }
        }
        expect(requests).toBe(0);
      });

      test("valid submit goes through the mock provider and shows success", async ({ page }) => {
        const problems = watchPage(page);
        await open(page, locale, spec.path);
        await spec.fillValid(page, "+213 661 23 45 67");
        const [res] = await Promise.all([
          page.waitForResponse((r) => r.url().endsWith(`/api/forms/${spec.type}`) && r.request().method() === "POST"),
          form(page).locator('button[type="submit"]').click(),
        ]);
        expect(res.status()).toBe(200);
        const body = (await res.json()) as { ok: boolean; id: string };
        expect(body.ok).toBe(true);
        expect(body.id).toMatch(/^[0-9a-f-]{36}$/);
        if (spec.phoneField) expect(res.request().postDataJSON()[spec.phoneField]).toBe("+213661234567"); // normalised on the client

        await expect(page.getByRole("status").filter({ hasText: t.forms.successTitle })).toBeVisible();
        expectNoProblems(problems);
      });

      test("honeypot: a filled 'fax' field is sent and silently accepted", async ({ page }) => {
        await open(page, locale, spec.path);
        await spec.fillValid(page, "0661234567");
        await form(page).locator('input[name="fax"]').fill("http://spam.example", { force: true });
        const [res] = await Promise.all([
          page.waitForResponse((r) => r.url().endsWith(`/api/forms/${spec.type}`)),
          form(page).locator('button[type="submit"]').click(),
        ]);
        expect(res.request().postDataJSON().fax).toBe("http://spam.example");
        expect(res.status()).toBe(200); // bots see a success…
        await expect(page.getByRole("status").first()).toBeVisible();
      });
    });
  }
}

// ScanEvent registration forms: each page embeds the Manager form of its kind, in the page language.
// The frame is answered by a local stub (no request leaves the test machine); the stub reports its height
// the way the real forms do (postMessage "sf-height"), and the frame must follow it.
const EMBEDS: { kind: ScanEventFormKind; path: string; title: (t: (typeof messages)[Locale]) => string }[] = [
  { kind: "visitor", path: "/register", title: (t) => t.registerPage.formTitle },
  { kind: "exhibitor", path: "/exhibit", title: (t) => t.exhibitPage.formTitle },
  { kind: "partner", path: "/partners", title: (t) => t.partnersPage.formTitle },
];

for (const locale of LOCALES) {
  const t = messages[locale];
  for (const e of EMBEDS) {
    test(`ScanEvent ${e.kind} form embedded on ${e.path} (${locale})`, async ({ page }, info) => {
      test.skip(info.project.name !== "mobile" && info.project.name !== "desktop", "forms: mobile + desktop");
      const url = scaneventFormUrl(e.kind, locale);
      expect(url).toBe(`${scanevent.formsBase}${scanevent.forms[e.kind]}_${locale}`);
      await page.route(`${scanevent.formsOrigin}/**`, (route) =>
        route.fulfill({
          contentType: "text/html",
          body: `<!doctype html><html><body style="margin:0"><form><input name="email"></form>
            <script>parent.postMessage({ type: "sf-height", height: 1234 }, "*");</script></body></html>`,
        }),
      );
      await page.goto(`/${locale}${e.path}`);
      await settled(page);
      const frame = page.locator(`iframe[src="${url}"]`);
      await frame.scrollIntoViewIfNeeded();
      await expect(frame).toHaveCount(1);
      await expect(frame).toHaveAttribute("title", e.title(t));
      await expect(page.frameLocator(`iframe[src="${url}"]`).locator('input[name="email"]')).toBeAttached();
      await expect.poll(async () => Math.round((await frame.boundingBox())?.height ?? 0)).toBe(1234);
    });
  }
}
