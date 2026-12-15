import { randomUUID } from "node:crypto";
import type { FormProvider } from "./types";

/** Default provider: logs the submission and returns a mock UUID. Nothing is stored. */
export const mockProvider: FormProvider = {
  name: "mock",
  async submit(type, data, meta) {
    const id = randomUUID();
    console.info(`[forms:mock] ${type} ${id}`, JSON.stringify({ ...meta, fields: Object.keys(data) }));
    return { id };
  },
};
