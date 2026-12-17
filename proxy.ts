import { type NextRequest, type NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import {
  applySecurityHeaders,
  buildContentSecurityPolicy,
} from "./lib/security-headers";

const handleI18n = createMiddleware(routing);

const LOCALE_COOKIE = "NEXT_LOCALE";
const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const serializeLocaleCookie = (value: string) => {
  const parts = [
    `${LOCALE_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    `Max-Age=${LOCALE_COOKIE_MAX_AGE}`,
    "SameSite=Lax",
    "HttpOnly",
  ];
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  return parts.join("; ");
};

/**
 * next-intl's public CookieAttributes type omits httpOnly, but runtime spreads
 * whatever we pass. Still rewrite Set-Cookie so any non-HttpOnly NEXT_LOCALE
 * emitted by next-intl is upgraded before the response leaves middleware.
 */
const hardenLocaleCookie = (request: NextRequest, response: NextResponse) => {
  const value =
    response.cookies.get(LOCALE_COOKIE)?.value ||
    request.cookies.get(LOCALE_COOKIE)?.value;
  if (!value) return;

  response.cookies.set(LOCALE_COOKIE, value, {
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
  });

  // Prefer rewriting raw Set-Cookie headers so any non-HttpOnly NEXT_LOCALE
  // written by next-intl is replaced before the response is sent.
  if (typeof response.headers.getSetCookie !== "function") return;

  const existing = response.headers.getSetCookie();
  if (existing.length === 0) return;

  response.headers.delete("Set-Cookie");
  let wroteLocale = false;
  for (const cookie of existing) {
    if (/^NEXT_LOCALE=/i.test(cookie)) {
      response.headers.append("Set-Cookie", serializeLocaleCookie(value));
      wroteLocale = true;
    } else {
      response.headers.append("Set-Cookie", cookie);
    }
  }
  if (!wroteLocale) {
    response.headers.append("Set-Cookie", serializeLocaleCookie(value));
  }
};

const CSRF_COOKIE = "sp_csrf";

const readRequestCookie = (request: NextRequest, name: string) =>
  request.cookies.get(name)?.value?.trim() ?? "";

const issueCsrfCookie = (request: NextRequest, response: NextResponse) => {
  const token =
    request.headers.get("x-csrf-token")?.trim() ||
    readRequestCookie(request, CSRF_COOKIE) ||
    Buffer.from(crypto.randomUUID()).toString("base64url");
  request.headers.set("x-csrf-token", token);
  response.headers.append(
    "Set-Cookie",
    [
      `${CSRF_COOKIE}=${encodeURIComponent(token)}`,
      "Path=/",
      "SameSite=Lax",
      `Max-Age=${60 * 60 * 12}`,
      process.env.NODE_ENV === "production" ? "Secure" : "",
    ]
      .filter(Boolean)
      .join("; "),
  );
  return token;
};

const proxy = (request: NextRequest) => {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildContentSecurityPolicy(nonce);
  const csrfToken =
    readRequestCookie(request, CSRF_COOKIE) ||
    Buffer.from(crypto.randomUUID()).toString("base64url");

  // next-intl forwards request.headers into NextResponse.next({ request: { headers } }).
  request.headers.set("x-nonce", nonce);
  request.headers.set("x-csrf-token", csrfToken);
  request.headers.set("Content-Security-Policy", csp);

  const response = handleI18n(request);
  hardenLocaleCookie(request, response);
  issueCsrfCookie(request, response);
  applySecurityHeaders(response.headers, { csp });
  // Locale redirects (e.g. GET / → /en) are 307s with an empty body. ZAP flags
  // missing Content-Type; declare a non-HTML type rather than omitting it.
  if (response.status >= 300 && response.status < 400) {
    response.headers.set("Cache-Control", "no-store");
    if (!response.headers.get("content-type")) {
      response.headers.set("Content-Type", "text/plain; charset=utf-8");
    }
  }
  return response;
};

export default proxy;

export const config = {
  // Skip Next internals, API, and static file-like paths (*.*), including
  // /robots.txt and /sitemap.xml (served by dedicated route handlers with CSP).
  matcher: ["/((?!api|trpc|_next|_vercel|.*\\..*).*)"],
};
