import { randomUUID } from "node:crypto";
import type { FormProvider } from "./types";

/**
 * Google Sheets provider (stub, ready to wire).
 * Expected setup: a Google Apps Script web app bound to the sheet, deployed as
 * "Execute as me / Anyone", whose doPost(e) appends JSON.parse(e.postData.contents)
 * to a tab named after `type`. Set GOOGLE_SHEETS_WEBHOOK_URL to its /exec URL.
 * TODO: confirm sheet structure (one tab per form type) with the organiser.
 */
export const googleSheetsProvider: FormProvider = {
  name: "google-sheets",
  async submit(type, data, meta) {
    const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (!url) throw new Error("GOOGLE_SHEETS_WEBHOOK_URL is not set");
    const id = randomUUID();
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, type, ...meta, ...data }),
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`Google Sheets webhook failed: ${res.status}`);
    return { id };
  },
};
