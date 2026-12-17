import { NextResponse, type NextRequest } from "next/server";
import { readSessionToken, SESSION_COOKIE } from "@/lib/session-token";

// Early redirects only. Pages and actions still check the role with requireUser().
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const user = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const home = user ? `/${user.role}` : "/login";
  const isAllowed = pathname === home || pathname.startsWith(`${home}/`);

  return isAllowed
    ? NextResponse.next()
    : NextResponse.redirect(new URL(home, request.url));
}

export const config = {
  matcher: ["/", "/login", "/manager/:path*", "/employee/:path*"],
};
