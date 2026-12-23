"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/app/[locale]/components/main/Header";
import Button from "@/app/[locale]/components/ui/Button";
import {
 ShieldCheck,
 CreditCard,
 Lock,
 Sparkles,
 CheckCircle2,
 ArrowRight,
 Apple,
 Check,
 Zap,
 Wallet,
 Loader2,
 AlertCircle,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { apiRequest } from "@/lib/api";
import { formatMoney } from "@/lib/format-price";
import { isSafeCheckoutUrl } from "@/lib/safe-href";
import CsrfField from "@/app/[locale]/components/ui/CsrfField";
import {
 type BillingCycle,
 type CatalogPlan,
 siblingPlanForCycle,
} from "@/lib/subscription-plans";

type PaymentMethodId = "mada" | "visa" | "mastercard" | "applepay" | "stcpay";

const paymentOptions: Array<{
 id: PaymentMethodId;
 labelKey: "mada" | "visa" | "mastercard" | "applePay" | "stcPay";
 icon: typeof CreditCard;
}> = [
 { id: "mada", labelKey: "mada", icon: CreditCard },
 { id: "visa", labelKey: "visa", icon: CreditCard },
 { id: "mastercard", labelKey: "mastercard", icon: CreditCard },
 { id: "applepay", labelKey: "applePay", icon: Apple },
 { id: "stcpay", labelKey: "stcPay", icon: Wallet },
];

type CheckoutResponse = {
 message: string;
 providerConfigured: boolean;
 payment: {
 id: number;
 amount: string;
 currency: string;
 status: string;
 paymentMethod: PaymentMethodId;
 };
 subscription: {
 id: number;
 status: string;
 planId: number;
 planName: string;
 };
 checkout: {
 provider: string;
 mode: "hosted_redirect" | "payment_intent_form";
 checkoutUrl: string | null;
 intentId?: string;
 amountMinor: number;
 currency: string;
 methods: string[];
 supportedNetworks: string[];
 } | null;
};

type UiState = "idle" | "redirecting" | "pending_config" | "error";

const PaymentPageContent = ({ csrfToken }: { csrfToken: string }) => {
 const t = useTranslations("PaymentPage");
 const locale = useLocale();
 const searchParams = useSearchParams();
 const requestedPlanId = Number(searchParams.get("planId"));
 const requestedCycle: BillingCycle =
 searchParams.get("cycle") === "yearly" ? "yearly" : "monthly";
 const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>("mada");
 const [billingCycle, setBillingCycle] = useState<BillingCycle>(requestedCycle);
 const [plans, setPlans] = useState<CatalogPlan[]>([]);
 const [providerConfigured, setProviderConfigured] = useState(false);
 const [activeProvider, setActiveProvider] = useState("moyasar");
 const [isSubmitting, setIsSubmitting] = useState(false);
 const [uiState, setUiState] = useState<UiState>("idle");
 const [errorMessage, setErrorMessage] = useState<string | null>(null);

 useEffect(() => {
 void apiRequest<{
 plans: CatalogPlan[];
 providerConfigured?: boolean;
 activeProvider?: string;
 }>("/api/plans")
 .then((result) => {
 setPlans(Array.isArray(result.plans) ? result.plans : []);
 setProviderConfigured(Boolean(result.providerConfigured));
 if (result.activeProvider) setActiveProvider(result.activeProvider);
 })
 .catch(() => setPlans([]));
 }, []);

 const selectedPlan = useMemo(() => {
 const requested = plans.find((plan) => plan.id === requestedPlanId) ?? null;
 if (requested && requestedPlanId > 0 && billingCycle === requestedCycle) {
 return requested;
 }
 return siblingPlanForCycle(plans, requested, billingCycle);
 }, [plans, requestedPlanId, billingCycle, requestedCycle]);

 const priceLabel = selectedPlan ? formatMoney(selectedPlan.price, selectedPlan.currency) : "—";
 const taxLabel = selectedPlan ? formatMoney(0, selectedPlan.currency) : "—";

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 if (isSubmitting || !selectedPlan) return;
 setIsSubmitting(true);
 setErrorMessage(null);
 setUiState("idle");

 void apiRequest<CheckoutResponse>("/api/payments/checkout", {
 method: "POST",
 body: {
 billingCycle,
 planId: selectedPlan.id,
 paymentMethod: selectedMethod,
 locale,
 },
 })
 .then((result) => {
 if (!result.providerConfigured || !result.checkout?.checkoutUrl) {
 setUiState("pending_config");
 setIsSubmitting(false);
 return;
 }
 if (!isSafeCheckoutUrl(result.checkout.checkoutUrl)) {
 setUiState("error");
 setErrorMessage(t("errorGeneric"));
 setIsSubmitting(false);
 return;
 }
 setUiState("redirecting");
 window.location.assign(result.checkout.checkoutUrl);
 })
 .catch((error: unknown) => {
 setUiState("error");
 setErrorMessage(error instanceof Error ? error.message : t("errorGeneric"));
 setIsSubmitting(false);
 });
 };

 return (
 <>
 <Header />

 <main className="min-h-dvh pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-ink transition-colors duration-200">
 <div className="flex flex-col items-center text-center gap-3 mb-12">
 <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-500/10 text-success-fg dark:text-emerald-400 border border-emerald-500/20 text-xs font-extrabold uppercase tracking-wider backdrop-blur-md">
 <ShieldCheck className="w-4 h-4" />
 <span>{t("badge")}</span>
 </div>

 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-ink">
 {t("title")}
 </h1>

 <p className="text-xs sm:text-sm text-subtle dark:text-muted-ink max-w-lg leading-relaxed font-medium">
 {t("subtitle")}
 </p>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
 <div className="lg:col-span-7 flex flex-col gap-6">
 <div className="p-6 sm:p-8 bg-surface/90 border border-line shadow-2xl shadow-black/5 backdrop-blur-xl relative overflow-hidden">
 <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-violet-400" />

 <h3 className="text-base font-bold text-ink mb-6 flex items-center justify-between">
 <span>{t("paymentMethodTitle")}</span>
 <Sparkles className="h-4 w-4 text-accent-fg" />
 </h3>

 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 mb-8">
 {paymentOptions.map((option) => {
 const Icon = option.icon;
 const isSelected = selectedMethod === option.id;
 return (
 <button
 key={option.id}
 type="button"
 onClick={() => setSelectedMethod(option.id)}
 className={`relative flex items-center gap-3 border p-4 text-start text-xs font-bold transition-colors duration-150 sm:text-sm ${
 isSelected
 ? "border-violet-400/50 bg-violet-500/10 text-accent-fg ring-1 ring-violet-400/40"
 : "border-line bg-canvas/60 text-muted-ink hover:border-violet-400/30 hover:text-ink"
 }`}
 >
 <div className={`shrink-0 p-2 ${isSelected ? "bg-violet-600 text-white" : "bg-raised text-muted-ink"}`}>
 <Icon className="w-4 h-4" />
 </div>
 <span className="flex-1 truncate">{t(option.labelKey)}</span>
 {isSelected && (
 <div className="flex h-5 w-5 shrink-0 items-center justify-center bg-violet-600 text-white">
 <Check className="w-3 h-3 stroke-[3]" />
 </div>
 )}
 </button>
 );
 })}
 </div>

 <form method="post" action="" onSubmit={handleSubmit} className="flex flex-col gap-4">
 <CsrfField token={csrfToken} />
 <p className="text-sm text-muted-ink dark:text-ink-secondary leading-relaxed">
 {t("providerNotice", { provider: activeProvider })}
 </p>

 <div className=" border border-line bg-surface/70 dark:bg-raised/40 p-4 text-xs text-subtle dark:text-muted-ink leading-relaxed">
 {t("hostedCheckoutHint")}
 </div>

 {uiState === "pending_config" ? (
 <div className=" border border-amber-500/30 bg-amber-500/10 p-4">
 <p className="font-bold text-warning-fg dark:text-warning-fg">{t("pendingTitle")}</p>
 <p className="mt-1 text-xs text-muted-ink dark:text-ink-secondary">{t("pendingDescription")}</p>
 </div>
 ) : null}

 {uiState === "redirecting" ? (
 <div className=" border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-start gap-3">
 <Loader2 className="w-4 h-4 mt-0.5 animate-spin text-success-fg" />
 <div>
 <p className="font-bold text-success-fg dark:text-success-fg">{t("redirectingTitle")}</p>
 <p className="mt-1 text-xs text-muted-ink dark:text-ink-secondary">{t("redirectingDescription")}</p>
 </div>
 </div>
 ) : null}

 {uiState === "error" && errorMessage ? (
 <div className=" border border-rose-500/30 bg-rose-500/10 p-4 flex items-start gap-3">
 <AlertCircle className="w-4 h-4 mt-0.5 text-rose-500" />
 <div>
 <p className="font-bold text-rose-700 dark:text-rose-300">{t("errorTitle")}</p>
 <p className="mt-1 text-xs text-muted-ink dark:text-ink-secondary">{errorMessage}</p>
 </div>
 </div>
 ) : null}

 {!providerConfigured ? (
 <p className="text-xs text-warning-fg dark:text-amber-400 font-medium">
 {t("credentialsMissing")}
 </p>
 ) : null}

 <Button
 type="submit"
 disabled={isSubmitting || !selectedPlan}
 className="group mt-4 flex h-12 w-full items-center justify-center gap-2 bg-violet-600 text-sm font-extrabold text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] transition-colors hover:bg-violet-500 disabled:opacity-60"
 >
 <span>{t("payNow")} ({priceLabel})</span>
 {isSubmitting ? (
 <Loader2 className="w-4 h-4 animate-spin" />
 ) : (
 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
 )}
 </Button>
 </form>
 </div>

 <div className="flex items-center justify-center gap-2 text-xs text-muted-ink font-medium">
 <Lock className="w-3.5 h-3.5 text-emerald-500" />
 <span>{t("secureBadge")}</span>
 </div>
 </div>

 <div className="lg:col-span-5 flex flex-col gap-6">
 <div className="p-6 sm:p-8 bg-surface/60 border border-line shadow-sm flex flex-col gap-6 backdrop-blur-xl">
 <h3 className="text-base font-bold text-ink border-b border-line pb-4 flex items-center justify-between">
 <span>{t("summaryTitle")}</span>
 <Zap className="h-4 w-4 text-accent-fg" />
 </h3>

 <div className="flex flex-col gap-3">
 <span className="text-xs font-bold text-subtle dark:text-muted-ink">{t("billingCycleTitle")}</span>
 <div className="grid grid-cols-2 gap-2 p-1 bg-raised/60 dark:bg-raised/60 border border-line-accent">
 <button
 type="button"
 onClick={() => setBillingCycle("monthly")}
 className={`py-2 text-xs font-bold transition-all ${
 billingCycle === "monthly"
 ? "bg-violet-600 text-white"
 : "text-muted-ink hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 {t("monthlyOption")}
 </button>
 <button
 type="button"
 onClick={() => setBillingCycle("yearly")}
 className={`py-2 text-xs font-bold transition-all ${
 billingCycle === "yearly"
 ? "bg-violet-600 text-white"
 : "text-muted-ink hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 {t("yearlyOption")}
 </button>
 </div>
 </div>

 <div className="flex items-center justify-between pt-2">
 <div className="flex items-center gap-3">
 <div className="border border-line-accent bg-violet-500/10 p-2.5 text-accent-fg">
 <Sparkles className="w-4 h-4" />
 </div>
 <div className="flex flex-col">
 <span className="text-sm font-bold">{selectedPlan?.name || t("planName")}</span>
 <span className="text-[11px] text-muted-ink">
 {billingCycle === "yearly" ? t("billedAnnually") : t("billedMonthly")}
 </span>
 </div>
 </div>
 <span className="text-sm font-black">{priceLabel}</span>
 </div>

 <div className="h-px w-full bg-raised dark:bg-raised" />

 <div className="flex flex-col gap-3 text-xs text-subtle dark:text-muted-ink">
 <div className="flex justify-between">
 <span>{t("subtotal")}</span>
 <span className="font-bold text-ink-secondary dark:text-ink-secondary">{priceLabel}</span>
 </div>
 <div className="flex justify-between">
 <span>{t("tax")}</span>
 <span className="font-bold text-ink-secondary dark:text-ink-secondary">{taxLabel}</span>
 </div>
 </div>

 <div className="h-px w-full bg-raised dark:bg-raised" />

 <div className="flex justify-between items-baseline">
 <span className="text-sm font-bold text-ink">{t("total")}</span>
 <span className="text-3xl font-black text-accent-fg">{priceLabel}</span>
 </div>
 </div>

 <div className="p-5 bg-surface/40 border border-line flex items-start gap-3">
 <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
 <p className="text-xs text-subtle dark:text-muted-ink leading-relaxed font-medium">
 {t("guaranteeText")}
 </p>
 </div>
 </div>
 </div>
 </main>
 </>
 );
};

const PaymentPageFallback = () => (
 <main className="min-h-dvh pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto flex items-center justify-center text-subtle dark:text-muted-ink">
 <Loader2 className="w-6 h-6 animate-spin" aria-hidden />
 </main>
);

const PaymentClient = ({ csrfToken }: { csrfToken: string }) => (
 <Suspense fallback={<PaymentPageFallback />}>
 <PaymentPageContent csrfToken={csrfToken} />
 </Suspense>
);

export default PaymentClient;
