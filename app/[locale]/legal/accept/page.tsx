"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import Header from "../../components/main/Header";
import BaseLink from "../../components/ui/BaseLink";
import { CheckboxTile } from "../../components/ui/CheckboxTile";
import { apiRequest, ApiError } from "@/lib/api";
import { POLICY_VERSION } from "@/lib/legal-meta";
import { useSessionGate } from "@/lib/use-hydrated";
import { redirect } from "next/navigation";

const AcceptLegalPage = () => {
  const t = useTranslations("Legal");
  const auth = useTranslations("AuthPage");
  const router = useRouter();
  const { pending, isAuthenticated } = useSessionGate();
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    void apiRequest<{ needsAcceptance?: boolean }>("/api/legal/me")
      .then((status) => {
        if (!status.needsAcceptance) router.replace("/");
      })
      .catch(() => undefined);
  }, [isAuthenticated, router]);

  if (pending) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
        <div className="h-10 w-40 animate-pulse border border-line-accent bg-surface motion-reduce:animate-none" />
      </div>
    );
  }
  if (!isAuthenticated) redirect("/log-in");

  const submit = () => {
    if (!acceptTerms || !privacyAcknowledged) {
      setError(auth("acceptTermsFirst"));
      return;
    }
    setSaving(true);
    setError("");
    void apiRequest("/api/legal/accept", {
      method: "POST",
      body: {
        acceptTerms: true,
        privacyNoticeAcknowledged: true,
        marketingConsent,
        policyVersion: POLICY_VERSION,
        source: "renewal",
      },
    })
      .then(() => router.replace("/"))
      .catch((caught: unknown) => {
        setError(caught instanceof ApiError ? caught.message : t("acceptFailed"));
      })
      .finally(() => setSaving(false));
  };

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 pb-16 pt-28 text-ink sm:pt-32">
        <h1 className="text-3xl font-bold tracking-tight">{t("acceptTitle")}</h1>
        <p className="text-sm leading-7 text-muted-ink">{t("acceptIntro")}</p>
        <CheckboxTile
          checked={acceptTerms}
          onCheckedChange={setAcceptTerms}
          title={auth("acceptTerms")}
          description={auth("termsDescription")}
        />
        <BaseLink href="/legal/terms" className="text-sm font-medium text-ink underline">
          {auth("readTerms")}
        </BaseLink>
        <CheckboxTile
          checked={privacyAcknowledged}
          onCheckedChange={setPrivacyAcknowledged}
          title={auth("privacyNotice")}
          description={auth("privacyDescription")}
        />
        <BaseLink href="/legal/privacy" className="text-sm font-medium text-ink underline">
          {auth("readPrivacy")}
        </BaseLink>
        <CheckboxTile
          checked={marketingConsent}
          onCheckedChange={setMarketingConsent}
          title={auth("marketingConsent")}
          description={auth("marketingDescription")}
        />
        {error ? (
          <p className="text-sm text-danger-fg" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="inline-flex h-12 items-center justify-center bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-60"
        >
          {t("acceptSubmit")}
        </button>
      </main>
    </>
  );
};

export default AcceptLegalPage;
