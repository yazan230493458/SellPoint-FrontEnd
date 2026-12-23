"use client";

import React, { useEffect, useRef, useState } from "react";
import Header from "../components/main/Header";
import GreatInput from "../components/ui/GreatInput";
import { Lock, ArrowRight, Globe } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import Button from "../components/ui/Button";
import { useRouter } from "@/i18n/navigation";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { apiRequest, ApiError } from "@/lib/api";
import { applyAuthResponse, startOAuth } from "@/lib/auth-session";
import { clearAuthReturn, consumeAuthReturn, readAuthReturn, rememberAuthReturn } from "@/lib/auth-return";
import { useSessionGate } from "@/lib/use-hydrated";
import type { AuthResponse } from "@/lib/ads";
import Alert from "../components/ui/Alert";
import { useAlertStore } from "@/store/alert.store";
import BaseButton from "../components/ui/BaseButton";
import AccountSwitcher from "../components/ui/AccountSwitcher";
import CsrfField from "../components/ui/CsrfField";
import { createBorder } from "@/lib/border";

const oauthProviders = [
 {
 id: "google",
 label: "continueGoogle",
 btnClass:
 "w-full h-12 gap-2.5 flex justify-center items-center border border-line-accent bg-surface text-ink-secondary hover:bg-surface focus:ring-line dark:border-line dark:bg-raised dark:text-ink-secondary dark:hover:bg-raised/60",
 icon: <Globe className="h-5 w-5 shrink-0 text-violet-400" />,
 },
 {
 id: "github",
 label: "continueGitHub",
 btnClass:
 "w-full h-12 gap-2.5 flex justify-center items-center bg-[#24292e] text-white hover:bg-[#2c3137] focus:ring-line dark:bg-[#24292e] dark:text-white dark:hover:bg-[#2f363d]",
 icon: <FaGithub className="h-5 w-5 shrink-0" />,
 },
];

type LoginFormFields = {
 identifier: string;
 password: string;
};

const LoginForm = ({ csrfToken }: { csrfToken: string }) => {
 const t = useTranslations("AuthPage");
 const router = useRouter();
 const searchParams = useSearchParams();
 const oauthFailed =
 searchParams.get("error") === "google" || searchParams.get("error") === "github";
 const { setTitle, setDescription, onOpen } = useAlertStore();
 const { pending, isAuthenticated } = useSessionGate();

 const [formData, setFormData] = useState<LoginFormFields>({
 identifier: "",
 password: "",
 });
 const [rememberMe, setRememberMe] = useState(true);

 const handleInputChange = (field: keyof LoginFormFields, value: string) => {
 setFormData((prev) => ({ ...prev, [field]: value }));
 };

 const handleShowAlert = (alertTitle: string, alertDescription: string) => {
 setTitle?.(alertTitle);
 setDescription?.(alertDescription);
 onOpen?.();
 };

 const [submitting, setSubmitting] = useState(false);
 const [formError, setFormError] = useState("");
 const [challengeToken, setChallengeToken] = useState("");
 const [authenticatorCode, setAuthenticatorCode] = useState("");
 const redirectedAfterLogin = useRef(false);

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 if (submitting) return;

 const identifier = formData.identifier.trim();
 if (!challengeToken && (!identifier || !formData.password)) {
 setFormError(t("completeRequiredFields"));
 handleShowAlert(t("warning"), t("completeRequiredFields"));
 return;
 }

 setFormError("");
 setSubmitting(true);
 const request = challengeToken
 ? apiRequest<AuthResponse>("/api/log-in/2fa", {
 method: "POST",
 auth: false,
 body: { challengeToken, code: authenticatorCode.trim() },
 })
 : apiRequest<AuthResponse>("/api/log-in", {
 method: "POST",
 auth: false,
 body: { identifier, password: formData.password },
 });
 void request
 .then((payload) => {
 if (payload.twoFactorRequired && payload.challengeToken) {
 setChallengeToken(payload.challengeToken);
 return;
 }
 applyAuthResponse(payload);
 if (!rememberMe && typeof window !== "undefined") {
 sessionStorage.setItem("sellpoint-remember-me", "0");
 }
 redirectedAfterLogin.current = true;
 clearAuthReturn();
 router.push("/");
 })
 .catch((error: unknown) => {
 const message = error instanceof ApiError ? error.message : t("completeRequiredFields");
 setFormError(message);
 handleShowAlert(t("warning"), message);
 })
 .finally(() => setSubmitting(false));
 };

 useEffect(() => {
 const next = new URLSearchParams(window.location.search).get("next");
 if (next) rememberAuthReturn(next);
 else clearAuthReturn();
 }, []);

 useEffect(() => {
 if (pending || !isAuthenticated || redirectedAfterLogin.current) return;
 const next = readAuthReturn();
 if (next) router.replace(consumeAuthReturn());
 }, [pending, isAuthenticated, router]);

 useEffect(() => {
 if (!oauthFailed) return;
 const { setTitle, setDescription, onOpen } = useAlertStore.getState();
 setTitle?.(t("warning"));
 setDescription?.(t("oauthFailed"));
 onOpen?.();
 }, [oauthFailed, t]);

 return (
 <div className="min-h-dvh bg-transparent text-ink">
 <Alert />
 <Header />
 <main className="sp-page-gutter flex flex-col gap-8 sm:gap-10 items-center pt-28 sm:pt-36 pb-8">
 <div className="w-full max-w-2xl flex flex-col justify-center items-center gap-3 sm:gap-5 text-center">
 <h1 className="text-3xl sm:text-5xl font-bold">{t("welcomeBack")}</h1>
 <p className="text-sm sm:text-base text-subtle dark:text-muted-ink">
 {t("loginSubtitle")}
 </p>
 </div>

 {createBorder(
 <div className="w-full max-w-150 flex flex-col gap-5 mb-5 p-4 sm:p-5 bg-canvas text-ink">
 <AccountSwitcher
 defaultOpen
 hideWhenEmpty
 showAddOption={false}
 className=" border border-line dark:border-line bg-surface/60 dark:bg-surface/50 p-3"
 />
 <div className="flex flex-col items-center gap-3.5">
 {oauthProviders.map((provider) => (
 <Button
 className={`${provider.btnClass}`}
 key={provider.id}
 type="button"
 onClick={() => {
 rememberAuthReturn(readAuthReturn());
 startOAuth(provider.id as "google" | "github");
 }}
 >
 {provider.icon}
 <span>{t(provider.label)}</span>
 </Button>
 ))}
 </div>
 <div className="relative flex items-center justify-center my-2">
 <div className="w-full border-t border-line" />
 <span className="absolute bg-surface px-3 text-xs text-subtle dark:text-muted-ink uppercase tracking-wider">
 {t("orContinueWith")}
 </span>
 </div>
 <form method="post" action="" onSubmit={handleSubmit} className="flex flex-col gap-5">
 <CsrfField token={csrfToken} />
 <GreatInput
 id="identifier"
 name="identifier"
 label={t("emailOrUsername")}
 type="text"
 value={formData.identifier}
 onChange={(e) => handleInputChange("identifier", e.target.value)}
 className="w-full h-full outline-0"
 required
 />
 <GreatInput
 id="password"
 name="password"
 label={t("password")}
 type="password"
 value={formData.password}
 onChange={(e) => handleInputChange("password", e.target.value)}
 className="w-full h-full outline-0"
 required
 />
 {challengeToken ? (
 <GreatInput
 id="authenticatorCode"
 name="authenticatorCode"
 label={t("authenticatorCode")}
 type="text"
 inputMode="numeric"
 value={authenticatorCode}
 onChange={(e) => setAuthenticatorCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
 className="w-full h-full outline-0"
 required
 />
 ) : null}
 <div className="flex items-center justify-between text-sm">
 <label className="flex items-center gap-2 cursor-pointer select-none">
 <input
 type="checkbox"
 checked={rememberMe}
 onChange={(e) => setRememberMe(e.target.checked)}
 className="h-4 w-4 border-line-accent dark:border-line dark:bg-raised text-ink focus:ring-line dark:focus:ring-line"
 />
 <span className="text-subtle dark:text-muted-ink">
 {t("rememberMe")}
 </span>
 </label>
 
 <BaseLink
 href="/log-in/reset-password"
 className="font-medium text-ink hover:text-subtle dark:hover:text-ink-secondary hover:underline"
 >
 {t("forgotPassword")}
 </BaseLink>
 </div>
 {formError || oauthFailed ? (
 <p role="alert" className="text-sm text-danger-fg">
 {formError || t("oauthFailed")}
 </p>
 ) : null}
 <div className="flex flex-col gap-3 w-full mt-2">
 <BaseButton className="h-12 flex justify-center items-center gap-3 w-full transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={submitting}>
 <Lock className="h-4 w-4 text-ink" />
 <span className="text-ink">{t("logIn")}</span>
 <ArrowRight className="h-4 w-4 text-ink" />
 </BaseButton>

 <div className="flex justify-center items-center text-center text-sm text-subtle dark:text-muted-ink mt-2">
 {t("noAccount")}{" "}
 <BaseLink
 href="/registration"
 className="ms-1 font-semibold text-ink hover:text-subtle dark:hover:text-ink-secondary hover:underline"
 >
 {t("registration")}
 </BaseLink>
 </div>
 </div>
 </form>
 </div>,
 )}
 </main>
 </div>
 );
};

export default LoginForm;