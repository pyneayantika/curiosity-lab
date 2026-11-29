import { z } from "zod";

/** Result of a form's server action, shown back to the parent. */
export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  /** What the parent typed, so the form keeps it after an error. */
  values?: Record<string, string>;
  /** Badges just earned, as "emoji name" labels (kid space only). */
  newBadges?: string[];
  done?: boolean;
};

export const initialFormState: FormState = {};

/** Reads one text field from a form. Files and missing fields become undefined. */
export function textField(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === "string" ? value : undefined;
}

/** First error message for each field, in plain words for the form. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    result[key] ??= issue.message;
  }
  return result;
}
