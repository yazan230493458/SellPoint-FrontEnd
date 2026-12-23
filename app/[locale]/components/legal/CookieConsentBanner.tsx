"use client";

import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";
import { useTranslations } from "next-intl";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import {
  COOKIE_SETTINGS_EVENT,
  getConsentVisitorKey,
  readCookieConsent,
  writeCookieConsent,
} from "@/lib/cookie-consent";
import { POLICY_VERSION } from "@/lib/legal-meta";

const persistRemote = (analytics: boolean, marketing: boolean) => {
  void apiRequest("/api/legal/cookies", {
    method: "POST",
    body: {
      analytics,
      marketing,
      policyVersion: POLICY_VERSION,
      visitorKey: getConsentVisitorKey(),
      source: "cookie-banner",
    },
  }).catch(() => undefined);
};

const CookieConsentBanner = () => {
  const t = useTranslations("CookieConsent");
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const current = readCookieConsent();
    setReady(true);
    if (!current) {
      setOpen(true);
      return;
    }
    setAnalytics(current.analytics);
    setMarketing(current.marketing);
  }, []);

  useEffect(() => {
    const reopen = () => {
      const current = readCookieConsent();
      setAnalytics(current?.analytics ?? false);
      setMarketing(current?.marketing ?? false);
      setCustomize(true);
      setOpen(true);
    };
    window.addEventListener(COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, reopen);
  }, []);

  const save = (nextAnalytics: boolean, nextMarketing: boolean) => {
    writeCookieConsent({ analytics: nextAnalytics, marketing: nextMarketing });
    persistRemote(nextAnalytics, nextMarketing);
    setAnalytics(nextAnalytics);
    setMarketing(nextMarketing);
    setCustomize(false);
    setOpen(false);
  };

  if (!ready || !open) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-[var(--mobile-nav-height)] z-40 px-3 pb-3 md:bottom-0 md:px-6 md:pb-6"
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 border border-line-accent bg-surface p-4 text-ink shadow-[0_0_24px_rgba(124,58,237,0.16)] sm:p-5">
        <div className="flex items-start gap-3">
          <Cookie className="mt-0.5 size-5 shrink-0 text-accent-fg" aria-hidden />
          <div className="min-w-0">
            <h2 id="cookie-consent-title" className="text-base font-semibold">
              {t("title")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-ink">{t("description")}</p>
            <p className="mt-2 text-xs leading-5 text-subtle">
              {t("policyNote")}{" "}
              <BaseLink href="/legal/cookies" className="font-medium text-ink underline">
                {t("cookiePolicy")}
              </BaseLink>
            </p>
          </div>
        </div>

        {customize ? (
          <div className="flex flex-col gap-3 border border-line bg-canvas p-3">
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked disabled className="mt-1 size-4 accent-violet-600" />
              <span>
                <span className="font-medium">{t("necessaryTitle")}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-ink">{t("necessaryDescription")}</span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(event) => setAnalytics(event.target.checked)}
                className="mt-1 size-4 accent-violet-600"
              />
              <span>
                <span className="font-medium">{t("analyticsTitle")}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-ink">{t("analyticsDescription")}</span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={marketing}
                onChange={(event) => setMarketing(event.target.checked)}
                className="mt-1 size-4 accent-violet-600"
              />
              <span>
                <span className="font-medium">{t("marketingTitle")}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-ink">{t("marketingDescription")}</span>
              </span>
            </label>
          </div>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={() => save(true, true)}
            className="inline-flex h-11 items-center justify-center bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500"
          >
            {t("acceptAll")}
          </button>
          <button
            type="button"
            onClick={() => save(false, false)}
            className="inline-flex h-11 items-center justify-center border border-line-accent bg-raised px-4 text-sm font-medium text-ink hover:bg-surface"
          >
            {t("rejectOptional")}
          </button>
          {customize ? (
            <button
              type="button"
              onClick={() => save(analytics, marketing)}
              className="inline-flex h-11 items-center justify-center border border-line-accent px-4 text-sm font-medium text-ink hover:bg-raised"
            >
              {t("savePreferences")}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCustomize(true)}
              className="inline-flex h-11 items-center justify-center border border-line-accent px-4 text-sm font-medium text-ink hover:bg-raised"
            >
              {t("customize")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CookieConsentBanner;
