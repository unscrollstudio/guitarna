import type { FormType } from "../schemas";

export interface FormProvider {
  name: string;
  /** Persist/forward a validated submission and return a registration/reference ID. */
  submit(type: FormType, data: Record<string, unknown>, meta: { receivedAt: string; locale?: string }): Promise<{ id: string }>;
}
