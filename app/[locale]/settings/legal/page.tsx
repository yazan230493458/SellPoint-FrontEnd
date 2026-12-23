"use client";

import { useEffect, useState } from "react";
import { Cookie, FileText, Shield } from "lucide-react";
import { useTranslations } from "next-intl";
import { redirect } from "next/navigation";
import SettingsPage from "../page";
import BaseLink from "../../components/ui/BaseLink";
import { apiRequest, ApiError } from "@/lib/api";
import { useSessionGate } from "@/lib/use-hydrated";
import { LEGAL_SLUGS, POLICY_UPDATED_AT, POLICY_VERSION } from "@/lib/legal-meta";
import {
  getConsentVisitorKey,
  readCookieConsent,
  writeCookieConsent,
} from "@/lib/cookie-consent";

type ConsentStatus = {
  policyVersion: string;
  updatedAt: string;
  termsAccepted: boolean;
  privacyAcknowledged: boolean;
  marketingConsent: boolean;
  cookiePreferences: { analytics?: boolean; marketing?: boolean } | null;
};

const LegalSettingsPage = () => {
  const t = useTranslations("LegalSettingsPage");
  const legal = useTranslations("Legal");
  const cookies = useTranslations("CookieConsent");
  const { pending, user, isAuthenticated } = useSessionGate();
  const [status, setStatus] = useState<ConsentStatus | null>(null);
  const [analytics, setAnalytics] = useState(false);
  const [marketingCookies, setMarketingCookies] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const local = readCookieConsent();
    if (local) {
      setAnalytics(local.analytics);
      setMarketingCookies(local.marketing);
    }
    void apiRequest<ConsentStatus>("/api/legal/me")
      .then((result) => {
        setStatus(result);
        setMarketingConsent(result.marketingConsent);
        if (result.cookiePreferences) {
          setAnalytics(Boolean(result.cookiePreferences.analytics));
          setMarketingCookies(Boolean(result.cookiePreferences.marketing));
        }
      })
      .catch((caught: unknown) => {
        setError(caught instanceof ApiError ? caught.message : t("loadFailed"));
      });
  }, [t]);

  if (pending) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
        <div className="h-10 w-40 animate-pulse border border-line-accent bg-surface motion-reduce:animate-none" />
      </div>
    );
  }
  if (!user || !isAuthenticated) redirect("/log-in");

  const saveCookies = () => {
    const preferences = writeCookieConsent({
      analytics,
      marketing: marketingCookies,
    });
    setNotice("");
    setError("");
    void apiRequest("/api/legal/cookies", {
      method: "POST",
      body: {
        analytics: preferences.analytics,
        marketing: preferences.marketing,
        policyVersion: POLICY_VERSION,
        visitorKey: getConsentVisitorKey(),
        source: "settings",
      },
    })
      .then(() => setNotice(t("saved")))
      .catch((caught: unknown) => {
        setError(caught instanceof ApiError ? caught.message : t("saveFailed"));
      });
  };

  const saveMarketing = (next: boolean) => {
    setMarketingConsent(next);
    setNotice("");
    setError("");
    void apiRequest("/api/legal/marketing", {
      method: "POST",
      body: { marketingConsent: next, policyVersion: POLICY_VERSION },
    })
      .then(() => setNotice(t("saved")))
      .catch((caught: unknown) => {
        setError(caught instanceof ApiError ? caught.message : t("saveFailed"));
      });
  };

  return (
    <SettingsPage className="gap-6">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-sm leading-7 text-muted-ink">{t("subtitle")}</p>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <FileText className="size-4 text-accent-fg" aria-hidden />
          <h2 className="text-lg font-semibold">{t("policiesTitle")}</h2>
        </div>
        <p className="text-sm text-muted-ink">
          {legal("versionLabel")}: {status?.policyVersion ?? POLICY_VERSION}
          <span className="mx-2">·</span>
          {legal("updatedLabel")}: {status?.updatedAt ?? POLICY_UPDATED_AT}
        </p>
        <p className="text-sm text-muted-ink">
          {t("termsStatus")}: {status?.termsAccepted ? t("accepted") : t("required")}
        </p>
        <p className="text-sm text-muted-ink">
          {t("privacyStatus")}: {status?.privacyAcknowledged ? t("acknowledged") : t("required")}
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {LEGAL_SLUGS.map((slug) => (
            <BaseLink
              key={slug}
              href={`/legal/${slug}`}
              className="border border-line bg-canvas px-3 py-2 text-sm text-ink hover:bg-raised"
            >
              {legal(`pages.${slug}`)}
            </BaseLink>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Cookie className="size-4 text-accent-fg" aria-hidden />
          <h2 className="text-lg font-semibold">{t("cookiesTitle")}</h2>
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked disabled className="mt-1 size-4" />
          <span>
            <span className="font-medium">{cookies("necessaryTitle")}</span>
            <span className="mt-1 block text-xs text-muted-ink">{cookies("necessaryDescription")}</span>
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
            <span className="font-medium">{cookies("analyticsTitle")}</span>
            <span className="mt-1 block text-xs text-muted-ink">{cookies("analyticsDescription")}</span>
          </span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={marketingCookies}
            onChange={(event) => setMarketingCookies(event.target.checked)}
            className="mt-1 size-4 accent-violet-600"
          />
          <span>
            <span className="font-medium">{cookies("marketingTitle")}</span>
            <span className="mt-1 block text-xs text-muted-ink">{cookies("marketingDescription")}</span>
          </span>
        </label>
        <button
          type="button"
          onClick={saveCookies}
          className="inline-flex h-11 w-fit items-center bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500"
        >
          {t("saveCookies")}
        </button>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Shield className="size-4 text-accent-fg" aria-hidden />
          <h2 className="text-lg font-semibold">{t("marketingTitle")}</h2>
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={marketingConsent}
            onChange={(event) => saveMarketing(event.target.checked)}
            className="mt-1 size-4 accent-violet-600"
          />
          <span>{t("marketingLabel")}</span>
        </label>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{t("privacyRequestsTitle")}</h2>
        <p className="text-sm leading-7 text-muted-ink">{t("privacyRequestsBody")}</p>
        <BaseLink href="/contact" className="text-sm font-medium text-ink underline">
          {t("contactLink")}
        </BaseLink>
      </section>

      {notice ? <p className="text-sm text-success-fg">{notice}</p> : null}
      {error ? <p className="text-sm text-danger-fg">{error}</p> : null}
    </SettingsPage>
  );
};

export default LegalSettingsPage;
