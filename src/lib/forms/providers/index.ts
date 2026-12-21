import type { FormProvider } from "./types";
import { mockProvider } from "./mock";
import { googleSheetsProvider } from "./google-sheets";
import { customProvider } from "./custom";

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
