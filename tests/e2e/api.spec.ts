import { test, expect } from "./helpers";

/** /api/forms/[type] called directly. Desktop project only (server behaviour, no viewport). */
test.describe("forms API", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "API: once"));

  const validContact = { name: "Karim", email: "karim@example.com", subject: "Hello", message: "Test message", fax: "" };

  test("unknown type → 404", async ({ request, clientIp }) => {
    const r = await request.post("/api/forms/newsletter", { data: validContact, headers: { "x-forwarded-for": clientIp } });
    expect(r.status()).toBe(404);
  });

  test("GET is not allowed → 405", async ({ request }) => {
    const r = await request.get("/api/forms/contact");
    expect(r.status()).toBe(405);
  });

  test("malformed JSON → 400", async ({ request, clientIp }) => {
    // Buffer = raw bytes (a string would be JSON-encoded by Playwright).
    const r = await request.post("/api/forms/contact", {
      data: Buffer.from("{not json"),
      headers: { "content-type": "application/json", "x-forwarded-for": clientIp },
    });
    expect(r.status()).toBe(400);
    expect(await r.json()).toMatchObject({ ok: false, error: "bad_json" });
  });

  for (const raw of ["null", "[]", '"text"', "42"]) {
    test(`JSON that is not an object (${raw}) → 400, never a crash`, async ({ request, clientIp }) => {
      const r = await request.post("/api/forms/contact", {
        data: Buffer.from(raw),
        headers: { "content-type": "application/json", "x-forwarded-for": clientIp },
      });
      expect(r.status()).toBe(400);
      expect(await r.json()).toMatchObject({ ok: false, error: "bad_payload" });
    });
  }

  test("invalid payload → 422 with errors per field", async ({ request, clientIp }) => {
    const r = await request.post("/api/forms/visitor", {
      data: { firstName: "", email: "nope", phone: "123", days: [], consent: false, fax: "" },
      headers: { "x-forwarded-for": clientIp },
    });
    expect(r.status()).toBe(422);
    const body = (await r.json()) as { ok: boolean; errors: Record<string, string[]> };
    expect(body.ok).toBe(false);
    expect(body.errors.firstName).toContain("required");
    expect(body.errors.email).toContain("email");
    expect(body.errors.phone).toContain("phone");
    expect(body.errors.days).toContain("minDays");
    expect(body.errors.consent).toContain("consent");
    expect(body.errors).toHaveProperty("wilaya");
  });

  test("valid payload → 200 with an id (mock provider)", async ({ request, clientIp }) => {
    const r = await request.post("/api/forms/contact", { data: validContact, headers: { "x-forwarded-for": clientIp } });
    expect(r.status()).toBe(200);
    expect(await r.json()).toMatchObject({ ok: true, id: expect.stringMatching(/^[0-9a-f-]{36}$/) });
  });

  test("valid visitor payload with both phone formats", async ({ request, clientIp }) => {
    for (const phone of ["+213 661 23 45 67", "0661234567"]) {
      const r = await request.post("/api/forms/visitor", {
        data: { firstName: "A", lastName: "B", email: "a@b.dz", phone, wilaya: "16", ageRange: "18-24", profile: "student", days: ["d07"], masterclasses: [], consent: true, fax: "" },
        headers: { "x-forwarded-for": clientIp },
      });
      expect(r.status(), phone).toBe(200);
    }
  });

  test("honeypot short-circuits: even an invalid payload gets a fake success", async ({ request, clientIp }) => {
    const r = await request.post("/api/forms/visitor", { data: { fax: "bot", email: "x" }, headers: { "x-forwarded-for": clientIp } });
    expect(r.status()).toBe(200);
    expect(await r.json()).toMatchObject({ ok: true });
  });

  test("rate limit: 6th request within a minute from one IP → 429", async ({ request, clientIp }) => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const r = await request.post("/api/forms/contact", { data: validContact, headers: { "x-forwarded-for": clientIp } });
      statuses.push(r.status());
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
  });
});
