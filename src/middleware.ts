import { ADSENSE_FRAME_ANCESTORS_CSP } from "@/lib/adsense";
import { isIndexablePublicPath, isNoIndexPath } from "@/lib/public-routes";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  if (
    process.env.NODE_ENV === "production" &&
    request.nextUrl.pathname.startsWith("/dev/")
  ) {
    return new NextResponse(null, { status: 404 });
  }
  const res = NextResponse.next();
  res.headers.delete("X-Frame-Options");
  res.headers.delete("x-frame-options");
  res.headers.set("Content-Security-Policy", ADSENSE_FRAME_ANCESTORS_CSP);
  if (isNoIndexPath(request.nextUrl.pathname)) {
    const isReadableProblem = /^\/p\/[^/]+$/.test(request.nextUrl.pathname);
    res.headers.set("X-Robots-Tag", isReadableProblem ? "noindex, follow" : "noindex, nofollow");
  } else if (isIndexablePublicPath(request.nextUrl.pathname)) {
    res.headers.delete("X-Robots-Tag");
  }
  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
