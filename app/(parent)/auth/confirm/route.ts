import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const linkSchema = z.union([
  z.object({ token_hash: z.string().min(1).max(512), type: z.enum(["email", "magiclink", "signup"]) }),
  z.object({ code: z.string().min(1).max(512) }),
]);

/**
 * The magic link in the email lands here. We verify it, set the session cookie,
 * then always go to the parent home (never to an address taken from the link).
 */
export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const parsed = linkSchema.safeParse(params);
  const failure = NextResponse.redirect(new URL("/sign-in?error=link", request.url));
  if (!parsed.success) {
    return failure;
  }

  try {
    const supabase = await createClient();
    const { error } =
      "code" in parsed.data
        ? await supabase.auth.exchangeCodeForSession(parsed.data.code)
        : await supabase.auth.verifyOtp({ token_hash: parsed.data.token_hash, type: parsed.data.type });
    if (error) {
      return failure;
    }
  } catch {
    return failure;
  }

  return NextResponse.redirect(new URL("/parent", request.url));
}
