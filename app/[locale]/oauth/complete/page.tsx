"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { ApiError, apiRequest } from "@/lib/api";
import { applyAuthResponse } from "@/lib/auth-session";
import { clearAuthReturn } from "@/lib/auth-return";
import type { AuthResponse } from "@/lib/ads";
import { POLICY_VERSION } from "@/lib/legal-meta";
import BaseLink from "../../components/ui/BaseLink";
import Header from "../../components/main/Header";

const OAuthCompleteClient = () => {
 const t = useTranslations("AuthPage");
 const router = useRouter();
 const searchParams = useSearchParams();
 const code = searchParams.get("code")?.trim() ?? "";
 const [error, setError] = useState("");

 useEffect(() => {
 let cancelled = false;
 if (!code || code.length < 20) {
 setError(t("oauthFailed"));
 return;
 }

 void apiRequest<AuthResponse>("/api/auth/oauth/complete", {
 method: "POST",
 auth: false,
 body: { code },
 })
 .then(async (payload) => {
 if (cancelled) return;
 applyAuthResponse(payload);
 clearAuthReturn();
 const pendingConsent = sessionStorage.getItem("sp_pending_consent");
 if (pendingConsent) {
 try {
 const parsed = JSON.parse(pendingConsent) as {
 acceptTerms?: boolean;
 privacyNoticeAcknowledged?: boolean;
 marketingConsent?: boolean;
 policyVersion?: string;
 };
 if (parsed.acceptTerms && parsed.privacyNoticeAcknowledged && parsed.policyVersion === POLICY_VERSION) {
 await apiRequest("/api/legal/accept", {
 method: "POST",
 body: {
 acceptTerms: true,
 privacyNoticeAcknowledged: true,
 marketingConsent: Boolean(parsed.marketingConsent),
 policyVersion: POLICY_VERSION,
 source: "oauth",
 },
 });
 }
 } catch {
 // The consent gate will request acceptance if recording fails.
 }
 sessionStorage.removeItem("sp_pending_consent");
 }
 const status = await apiRequest<{ needsAcceptance?: boolean }>("/api/legal/me").catch(() => null);
 if (cancelled) return;
 router.replace(status?.needsAcceptance ? "/legal/accept" : "/");
 })
 .catch((reason: unknown) => {
 if (cancelled) return;
 if (reason instanceof ApiError) {
 setError(reason.message || t("oauthFailed"));
 return;
 }
 setError(t("oauthFailed"));
 });

 return () => {
 cancelled = true;
 };
 }, [code, router, t]);

 return (
 <>
 <Header />
 <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-4 py-28">
 <div className="flex w-full flex-col items-center gap-4 border border-line-accent bg-surface px-6 py-10 text-center shadow-[0_0_24px_rgba(124,58,237,0.16)]">
 {error ? (
 <>
 <p className="border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-danger-fg" role="alert">
 {error}
 </p>
 <BaseLink
 href="/log-in"
 className="inline-flex h-10 items-center justify-center bg-violet-600 px-5 text-sm font-medium text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] hover:bg-violet-500"
 >
 {t("logIn")}
 </BaseLink>
 </>
 ) : (
 <p className="text-sm text-muted-ink" role="status">
 {t("oauthLoading")}
 </p>
 )}
 </div>
 </main>
 </>
 );
};

const OAuthCompletePage = () => (
 <Suspense
 fallback={
 <div className="mx-auto flex min-h-dvh w-full max-w-md items-center justify-center px-4 py-28">
 <div className="h-10 w-40 animate-pulse border border-line-accent bg-surface motion-reduce:animate-none" />
 </div>
 }
 >
 <OAuthCompleteClient />
 </Suspense>
);

export default OAuthCompletePage;
