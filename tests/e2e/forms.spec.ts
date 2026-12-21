import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { test, expect, LOCALES, messages, settled, watchPage, expectNoProblems, type Locale } from "./helpers";

const jsQRPath = createRequire(__filename).resolve("jsqr/dist/jsQR.js");

type FormSpec = {
  type: "visitor" | "exhibitor" | "sponsor" | "contact";
  path: string;
  /** Fills every required field with valid data. */
  fillValid: (page: Page, phone: string) => Promise<void>;
  emailField: string;
  phoneField?: string;
};

const form = (page: Page) => page.locator("form").filter({ has: page.locator('button[type="submit"]') });
const check = (page: Page, name: string, value?: string) =>
  form(page).locator(`input[name="${name}"]${value ? `[value="${value}"]` : ""}`).check({ force: true });

const FORMS: FormSpec[] = [
  {
    type: "visitor",
    path: "/register",
    emailField: "email",
    phoneField: "phone",
    fillValid: async (page, phone) => {
      const f = form(page);
      await f.locator('[name="firstName"]').fill("Yacine");
      await f.locator('[name="lastName"]').fill("Benali");
      await f.locator('[name="email"]').fill("yacine@example.com");
      await f.locator('[name="phone"]').fill(phone);
      await f.locator('[name="wilaya"]').selectOption("16");
      await f.locator('[name="ageRange"]').selectOption("25-34");
      await f.locator('[name="profile"]').selectOption("musician");
      await check(page, "days", "d08");
      await check(page, "days", "d09");
      await check(page, "consent");
    },
  },
  {
    type: "exhibitor",
    path: "/exhibit",
    emailField: "email",
    phoneField: "phone",
    fillValid: async (page, phone) => {
      const f = form(page);
      await f.locator('[name="company"]').fill("Atelier Test");
      await f.locator('[name="activity"]').selectOption("luthier");
      await f.locator('[name="contactName"]').fill("Samir Test");
      await f.locator('[name="phone"]').fill(phone);
      await f.locator('[name="email"]').fill("samir@example.com");
      await f.locator('[name="wilaya"]').selectOption("25");
      await f.locator('[name="exhibits"]').fill("Handmade guitars and ouds.");
      await check(page, "consent");
    },
  },
  {
    type: "sponsor",
    path: "/partners",
    emailField: "email",
    phoneField: "phone",
    fillValid: async (page, phone) => {
      const f = form(page);
      await f.locator('[name="company"]').fill("Brand Test");
      await f.locator('[name="sector"]').fill("Telecom");
      await f.locator('[name="contactName"]').fill("Lina Test");
      await f.locator('[name="role"]').fill("Marketing lead");
      await f.locator('[name="phone"]').fill(phone);
      await f.locator('[name="email"]').fill("lina@example.com");
      await check(page, "interest", "premium");
      await check(page, "consent");
    },
  },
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

        if (spec.type !== "visitor") {
          await expect(page.getByRole("status").filter({ hasText: t.forms.successTitle })).toBeVisible();
        } else {
          // Visitor pass: name, scannable QR encoding the registration id, PNG download.
          await expect(page.getByRole("status").filter({ hasText: t.pass.success })).toBeVisible();
          await expect(page.getByText("Yacine Benali", { exact: true })).toBeVisible();
          const qr = page.getByRole("img", { name: new RegExp(t.pass.qrAlt.split("{id}")[0]!.trim()) });
          await expect(qr).toBeVisible();
          await page.addScriptTag({ path: jsQRPath });
          const decoded = await qr.evaluate(async (img: HTMLImageElement) => {
            await img.decode();
            const c = document.createElement("canvas");
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const ctx = c.getContext("2d")!;
            ctx.drawImage(img, 0, 0);
            const d = ctx.getImageData(0, 0, c.width, c.height);
            return (window as unknown as { jsQR: (d: Uint8ClampedArray, w: number, h: number) => { data: string } | null }).jsQR(d.data, c.width, c.height)?.data ?? null;
          });
          // Same QR as a ScanEvent badge (vCard): the scanner at the entrance finds the visitor by e-mail.
          expect(decoded).toContain("BEGIN:VCARD");
          expect(decoded).toContain("FN:Yacine Benali");
          expect(decoded).toContain("EMAIL:yacine@example.com");

          const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: t.pass.download }).click()]);
          expect(dl.suggestedFilename()).toMatch(/^guitarna-expo-2027-pass-[0-9A-F]{8}\.png$/);
          // Save a copy first: reading the browser's temp file directly can hit a Windows file lock.
          const saved = test.info().outputPath("pass.png");
          await dl.saveAs(saved);
          const bytes = await readFile(saved);
          expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a"); // PNG signature
          const fromPng = await page.evaluate(async (b64) => {
            const img = new Image();
            img.src = `data:image/png;base64,${b64}`;
            await img.decode();
            const c = document.createElement("canvas");
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const ctx = c.getContext("2d")!;
            ctx.drawImage(img, 0, 0);
            const d = ctx.getImageData(0, 0, c.width, c.height);
            return (window as unknown as { jsQR: (d: Uint8ClampedArray, w: number, h: number) => { data: string } | null }).jsQR(d.data, c.width, c.height)?.data ?? null;
          }, bytes.toString("base64"));
          expect(fromPng, "QR in the downloaded PNG").toBe(decoded);
        }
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
