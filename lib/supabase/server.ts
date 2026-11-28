import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getPublicEnv } from "@/lib/env";

/**
 * Supabase client for server components, server actions and route handlers.
 * Acts as the signed-in user (anon key + session cookie), so Row Level Security applies.
 */
export async function createClient() {
  // Read cookies first: this marks every page using it as per-visitor (never pre-rendered).
  const cookieStore = await cookies();
  const env = getPublicEnv();

  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a server component, where cookies are read-only.
          // Safe to ignore: session refresh will be handled by middleware in Session 2.
        }
      },
    },
  });
}
