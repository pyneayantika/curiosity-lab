import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

/**
 * Checks the public Supabase settings and returns them.
 * Throws a clear error naming the missing variables (never their values).
 */
export function parsePublicEnv(source: Record<string, string | undefined>): PublicEnv {
  const result = publicEnvSchema.safeParse(source);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => issue.path.join(".")))];
    throw new Error(`Missing or invalid environment variables: ${names.join(", ")}. See .env.example.`);
  }
  return result.data;
}

/**
 * Reads the public Supabase settings. Each variable is referenced by its full name
 * so that Next.js can inline it into browser code at build time.
 */
export function getPublicEnv(): PublicEnv {
  return parsePublicEnv({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
}

/** Like getPublicEnv, but returns null instead of throwing when settings are missing. */
export function readPublicEnv(): PublicEnv | null {
  try {
    return getPublicEnv();
  } catch {
    return null;
  }
}
