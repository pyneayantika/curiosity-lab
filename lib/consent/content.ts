import { z } from "zod";

/** Bump this when the consent wording changes, so parents can be asked again. */
export const CONSENT_VERSION = "v1";

/**
 * Shown on the consent screen. Leave empty until a real address is chosen;
 * the "Questions?" line is hidden while this is empty.
 */
export const PRIVACY_CONTACT_EMAIL = "";

/** The consent form sends one checkbox. Anything else is rejected. */
export const consentFormSchema = z.strictObject({
  guardian: z.literal("on", "Please tick the box to continue."),
});
