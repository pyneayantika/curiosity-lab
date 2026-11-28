import { z } from "zod";

export const signInSchema = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email("Please enter a valid email address.")).refine(
    (value) => value.length <= 254,
    "Please enter a valid email address.",
  ),
});
