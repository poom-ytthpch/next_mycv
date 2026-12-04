import { NextRequest, NextResponse } from "next/server";
import { localeCookie, localeHeader, parseLocale, resolveLocale } from "./lib/i18n";

export function middleware(request: NextRequest) {
  const pathLocale = parseLocale(request.nextUrl.pathname.replace(/^\//, ""));
  const requested = pathLocale ?? parseLocale(request.nextUrl.searchParams.get("lang"));
  const locale = resolveLocale(requested, request.cookies.get(localeCookie)?.value);
  const headers = new Headers(request.headers);
  headers.set(localeHeader, locale);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Cache-Control", "private, no-store");
  if (requested) {
    response.cookies.set(localeCookie, requested, {
      path: "/", maxAge: 60 * 60 * 24 * 365, httpOnly: true, sameSite: "lax",
      secure: request.nextUrl.protocol === "https:" || request.nextUrl.hostname === "poom-ytthpch.info",
    });
  }
  return response;
}
export const config = { matcher: ["/((?!api|_next|images|.*\\.).*)"] };
