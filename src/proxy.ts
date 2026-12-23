import { NextResponse, type NextRequest } from "next/server";
import { locales } from "./i18n/config";
import { negotiateLocale } from "./i18n/negotiate";

// Sends /path to /<locale>/path using the browser's Accept-Language header.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;

  const locale = negotiateLocale(request.headers.get("accept-language"));
  request.nextUrl.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next internals, API routes and files with an extension (favicon.ico, robots.txt...).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
