import type { Page } from "@playwright/test";
import { test, expect, LOCALES, messages, settled, watchPage, expectNoProblems, type Locale } from "./helpers";
import snapshots from "../../src/content/scanevent-forms";
import type { ScanEventFormKind, SfField } from "../../src/lib/scanevent-form-types";

type FormSpec = {
  type: "contact";
  path: string;
  /** Fills every required field with valid data. */
  fillValid: (page: Page, phone: string) => Promise<void>;
  emailField: string;
  phoneField?: string;
};

const form = (page: Page) => page.locator("form").filter({ has: page.locator('button[type="submit"]') });

// Visitor, exhibitor and partner registrations are the ScanEvent Manager forms drawn by the site
// (checked below, "ScanEvent forms"); the contact form is the only form the site runs itself.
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

// ScanEvent forms: drawn by the site from the Manager form (here its embedded copy: the e2e servers run
// with SCANEVENT_FORMS=off, so nothing reaches the real Manager and a valid send is answered by the relay).
const SF_PAGES: { kind: ScanEventFormKind; path: string }[] = [
  { kind: "visitor", path: "/register" },
  { kind: "exhibitor", path: "/exhibit" },
  { kind: "partner", path: "/partners" },
];

for (const locale of LOCALES) {
  const t = messages[locale];
  for (const sf of SF_PAGES) {
    const schema = snapshots[sf.kind][locale];
    const fields = schema.items.filter((x): x is SfField => x.kind === "field");
    test.describe(`ScanEvent ${sf.kind} form (${locale})`, () => {
      test.beforeEach(({}, info) => test.skip(info.project.name !== "mobile" && info.project.name !== "desktop", "forms: mobile + desktop"));

      test("every Manager field is drawn, no iframe, two columns on desktop", async ({ page }, info) => {
        await open(page, locale, sf.path);
        await expect(page.locator("iframe")).toHaveCount(0);
        for (const f of fields) await expect(form(page).locator(`[name="${f.name}"]`).first()).toBeAttached();
        const first = form(page).locator('input[name="prenom"], input[name="entreprise"]').first();
        const second = form(page).locator('input[name="nom"]').first();
        if (info.project.name === "desktop" && (await first.count()) && (await second.count())) {
          const [a, b] = [await first.boundingBox(), await second.boundingBox()];
          if (sf.kind === "visitor") expect(Math.abs((a?.y ?? 0) - (b?.y ?? 1)), "first and last name on one row").toBeLessThan(4);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "no horizontal scroll").toBe(true);
      });

      test("empty submit → translated inline errors, focus on a required field", async ({ page }) => {
        await open(page, locale, sf.path);
        await form(page).locator('button[type="submit"]').click();
        const errs = await errorTexts(page);
        expect(errs.length).toBeGreaterThan(1);
        for (const e of errs) expect(Object.values(t.forms.errors) as string[]).toContain(e);
        expect(await page.evaluate(() => !!document.activeElement && document.activeElement.closest("form") !== null)).toBe(true);
      });

      test("valid send → confirmation; visitors are sent to the ScanEvent app for their badge", async ({ page }) => {
        await open(page, locale, sf.path);
        const f = form(page);
        for (const fl of fields) {
          if (!fl.required) continue;
          if (fl.type === "select") await f.locator(`select[name="${fl.name}"]`).selectOption(fl.options[0]!.value);
          else if (fl.type === "radio" || fl.type === "checkbox") await f.locator(`input[name="${fl.name}"]`).first().check({ force: true });
          else if (fl.type === "textarea") await f.locator(`textarea[name="${fl.name}"]`).fill("Guitares et ouds");
          else await f.locator(`input[name="${fl.name}"]`).fill(fl.type === "email" ? "bakary.diallo@example.com" : fl.type === "tel" ? "0661234567" : "Bakary");
        }
        await f.locator('input[name="gdpr_consent"]').check({ force: true });
        const [res] = await Promise.all([
          page.waitForResponse((r) => r.url().endsWith(`/api/scanevent-form/${sf.kind}`)),
          f.locator('button[type="submit"]').click(),
        ]);
        expect(res.status()).toBe(200);
        const status = page.getByRole("status").filter({ hasText: t.forms.successTitle });
        await expect(status).toBeVisible();
        if (sf.kind === "visitor") {
          await expect(page.getByRole("link", { name: t.scaneventForm.appButton })).toHaveAttribute("href", "https://scanevent.net/install");
          await expect(page.getByRole("img", { name: /QR/i })).toHaveCount(0);
        }
      });
    });
  }
}
