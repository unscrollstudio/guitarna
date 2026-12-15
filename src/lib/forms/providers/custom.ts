import type { FormProvider } from "./types";

/**
 * Custom backend provider (stub, ready to wire).
 * POSTs { type, data, meta } to CUSTOM_FORMS_ENDPOINT with a bearer key and expects { id } back.
 * TODO: align the payload and response shape with the backend once it exists.
 */
export const customProvider: FormProvider = {
  name: "custom",
  async submit(type, data, meta) {
    const url = process.env.CUSTOM_FORMS_ENDPOINT;
    if (!url) throw new Error("CUSTOM_FORMS_ENDPOINT is not set");
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.CUSTOM_FORMS_API_KEY ? { Authorization: `Bearer ${process.env.CUSTOM_FORMS_API_KEY}` } : {}),
      },
      body: JSON.stringify({ type, data, meta }),
    });
    if (!res.ok) throw new Error(`Custom forms endpoint failed: ${res.status}`);
    const json = (await res.json()) as { id?: string };
    if (!json.id) throw new Error("Custom forms endpoint returned no id");
    return { id: json.id };
  },
};
