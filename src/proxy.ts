import { NextResponse, type NextRequest } from "next/server";
import { isPreviewSite } from "@/lib/preview";

const SESSION_COOKIE = "rsv_admin";

/**
 * Optimistic check only: sends people without a session cookie to the sign-in page.
 * Every admin page, action and route still checks the session against the database.
 */
export function proxy(request: NextRequest) {
  if (isPreviewSite) return NextResponse.redirect(new URL("/", request.url));

  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/admin/login";
  const isExport = pathname === "/admin/export";

  if (!isLogin && !isExport && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
