"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { isAppLocale, type AppLocale } from "@/i18n/locales";

const confirmedLocaleKey = "sp-confirmed-locale";

export const confirmSavedLocale = (locale: AppLocale) => {
  try {
    sessionStorage.setItem(confirmedLocaleKey, locale);
    localStorage.setItem(confirmedLocaleKey, locale);
  } catch {
    // Ignore storage failures (private mode / quota).
  }
};

const readConfirmedLocale = (): AppLocale | null => {
  try {
    const sessionValue = sessionStorage.getItem(confirmedLocaleKey);
    if (sessionValue && isAppLocale(sessionValue)) return sessionValue;
    const persistentValue = localStorage.getItem(confirmedLocaleKey);
    return persistentValue && isAppLocale(persistentValue)
      ? persistentValue
      : null;
  } catch {
    return null;
  }
};

type LocaleRouter = {
  replace: (
    href: string,
    options?: { locale?: AppLocale },
  ) => void;
};

/**
 * next-intl's usePathname() omits the query string. Replacing only the
 * pathname therefore drops search params such as planId and cycle.
 */
export const replaceLocale = (
  router: LocaleRouter,
  pathname: string,
  locale: AppLocale,
) => {
  const search =
    typeof window !== "undefined" ? window.location.search : "";
  const hash = typeof window !== "undefined" ? window.location.hash : "";
  router.replace(`${pathname}${search}${hash}`, { locale });
};

const LocaleHistory = () => {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const saved = readConfirmedLocale();
    if (!saved || saved === locale) return;
    replaceLocale(router, pathname, saved);
  }, [locale, pathname, router]);

  return null;
};

export default LocaleHistory;
