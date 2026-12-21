import type { FormProvider } from "./types";
import { mockProvider } from "./mock";
import { googleSheetsProvider } from "./google-sheets";
import { customProvider } from "./custom";
import { scaneventProvider } from "./scanevent";
import type { FormType } from "../schemas";

/**
 * Visitor, exhibitor and sponsor registrations go to the ScanEvent Manager (event 137), unless
 * SCANEVENT_FORMS=off (the e2e suite turns it off so that no test reaches the real Manager).
 * The contact form keeps the provider chosen by FORMS_PROVIDER.
 */
export function viaScanEvent(type: FormType): boolean {
  return type !== "contact" && (process.env.SCANEVENT_FORMS ?? "on").toLowerCase() !== "off";
}

export function providerFor(type: FormType): FormProvider {
  return viaScanEvent(type) ? scaneventProvider : getProvider();
}

export function getProvider(): FormProvider {
  switch ((process.env.FORMS_PROVIDER ?? "mock").toLowerCase()) {
    case "google-sheets":
      return googleSheetsProvider;
    case "custom":
      return customProvider;
    default:
      return mockProvider;
  }
}
