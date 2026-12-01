import { NextResponse, type NextRequest } from "next/server";
import { ACTIVE_CHILD_COOKIE } from "@/lib/kid/active-child";
import { launchPath } from "@/lib/pwa/launch";

/**
 * Start address of the installed app. Sends the child straight to Today when a child is already
 * picked; otherwise to the parent page. Those pages check sign-in and ownership themselves.
 */
export function GET(request: NextRequest) {
  const hasChild = Boolean(request.cookies.get(ACTIVE_CHILD_COOKIE)?.value);
  return NextResponse.redirect(new URL(launchPath(hasChild), request.url));
}
