import { defineRouting } from "next-intl/routing";
import { defaultLocale, localeCodes } from "./locales";

export const routing = defineRouting({
  locales: localeCodes,
  defaultLocale,
  localePrefix: "always",
  localeDetection: false,
  // httpOnly is intentionally set even though next-intl's public type omits it;
  // the middleware spreads cookie attrs into cookies.set() at runtime, and
  // proxy.ts also rewrites Set-Cookie to guarantee HttpOnly on the wire.
  localeCookie: {
    name: "NEXT_LOCALE",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    httpOnly: true,
  } as {
    name: string;
    maxAge: number;
    sameSite: "lax";
    secure: boolean;
    path: string;
  },
});
