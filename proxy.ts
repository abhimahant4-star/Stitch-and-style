import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/jwt";

/**
 * Optimistic edge check for the admin area. Every admin page and API route ALSO
 * verifies the session on the server (see lib/auth.ts), so this is defence in depth.
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/api/admin")) {
    if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    return NextResponse.next();
  }

  // Always let the login page through. It decides for itself (with a database check) whether the
  // visitor is already signed in. Redirecting here on the cookie signature alone caused an endless
  // loop when the cookie was validly signed but its admin no longer existed (e.g. after switching
  // databases): login -> dashboard -> login -> ...
  if (pathname === "/admin/login") return NextResponse.next();

  if (pathname.startsWith("/admin")) {
    if (!session) {
      const url = new URL("/admin/login", req.url);
      if (pathname !== "/admin" && pathname !== "/admin/dashboard") url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
