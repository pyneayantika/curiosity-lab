import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { readPublicEnv } from "@/lib/env";

/** Keeps the parent's sign-in session fresh on parent pages, and turns signed-out visitors away. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = readPublicEnv();
  if (!env) {
    return response;
  }

  const supabase = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value);
        }
      },
    },
  });

  // Refreshes the session cookie if needed. Do not add code between client creation and this call.
  const { data } = await supabase.auth.getUser();

  // Signed-out visitors go straight to sign-in. Pages check again on the server.
  // API routes answer with their own friendly JSON error instead of a redirect.
  const isApi = request.nextUrl.pathname.startsWith("/api/");
  if (!data.user && !isApi && !request.nextUrl.pathname.startsWith("/sign-in")) {
    const redirect = NextResponse.redirect(new URL("/sign-in", request.url));
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    return redirect;
  }
  return response;
}

export const config = {
  matcher: ["/parent/:path*", "/consent", "/child/:path*", "/sign-in", "/today", "/badges", "/ask", "/hello", "/api/ask"],
};
