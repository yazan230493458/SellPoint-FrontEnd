"use client";

import React, { Suspense, useEffect, useState } from "react";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import Header from "@/app/[locale]/components/main/Header";
import Button from "@/app/[locale]/components/ui/Button";
import { apiRequest } from "@/lib/api";
import { formatMoney } from "@/lib/format-price";

type VerifyResponse = {
 message: string;
 payment: {
 id: number;
 status: string;
 amount: string;
 currency: string;
 providerReference?: string | null;
 providerStatus?: string;
 };
};

type ResultState = "loading" | "success" | "failed" | "pending" | "error";

const PaymentResultPageContent = () => {
 const t = useTranslations("PaymentPage");
 const searchParams = useSearchParams();
 const paymentId = Number(searchParams.get("paymentId"));
 const providerPaymentId = searchParams.get("id");
 const [state, setState] = useState<ResultState>("loading");
 const [detail, setDetail] = useState<string | null>(null);
 const [amountLabel, setAmountLabel] = useState<string | null>(null);

 useEffect(() => {
 if (!paymentId || Number.isNaN(paymentId)) {
 setState("error");
 setDetail(t("resultMissingPayment"));
 return;
 }

 const body: {
 paymentId: number;
 providerPaymentId?: string;
 } = { paymentId };
 if (providerPaymentId) body.providerPaymentId = providerPaymentId;

 void apiRequest<VerifyResponse>("/api/payments/verify", {
 method: "POST",
 body,
 })
 .then((result) => {
 setAmountLabel(formatMoney(result.payment.amount, result.payment.currency));
 setDetail(result.message);
 if (result.payment.status === "COMPLETED") setState("success");
 else if (result.payment.status === "FAILED") setState("failed");
 else setState("pending");
 })
 .catch((error: unknown) => {
 setState("error");
 setDetail(error instanceof Error ? error.message : t("errorGeneric"));
 });
 }, [paymentId, providerPaymentId, t]);

 const icon =
 state === "success" ? (
 <CheckCircle2 className="w-10 h-10 text-emerald-500" />
 ) : state === "loading" || state === "pending" ? (
 <Loader2 className="h-10 w-10 animate-spin text-violet-400 motion-reduce:animate-none" />
 ) : (
 <AlertCircle className="w-10 h-10 text-rose-500" />
 );

 const title =
 state === "success"
 ? t("successTitle")
 : state === "failed"
 ? t("failedTitle")
 : state === "pending"
 ? t("resultPendingTitle")
 : state === "loading"
 ? t("verifyingTitle")
 : t("errorTitle");

 const description =
 state === "success"
 ? t("successDescription")
 : state === "failed"
 ? t("failedDescription")
 : state === "pending"
 ? t("resultPendingDescription")
 : state === "loading"
 ? t("verifyingDescription")
 : detail ?? t("errorGeneric");

 return (
 <>
 <Header />
 <main className="min-h-dvh pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto text-ink">
 <div className="flex flex-col items-center text-center gap-3 mb-10">
 <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 border text-xs font-extrabold uppercase tracking-wider ${
 state === "success"
 ? "border-emerald-500/20 bg-emerald-500/10 text-success-fg"
 : state === "failed" || state === "error"
 ? "border-rose-500/20 bg-rose-500/10 text-rose-300"
 : "border-line-accent bg-violet-500/10 text-accent-fg"
 }`}>
 <ShieldCheck className="w-4 h-4" />
 <span>{t("badge")}</span>
 </div>
 <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{t("resultPageTitle")}</h1>
 </div>

 <div className="border border-line-accent bg-surface/90 p-8 shadow-xl flex flex-col items-center gap-4 text-center">
 {icon}
 <h2 className="text-xl font-black">{title}</h2>
 <p className="text-sm text-subtle dark:text-muted-ink leading-relaxed max-w-md">{description}</p>
 {amountLabel ? (
 <p className="text-sm font-bold text-ink-secondary dark:text-ink-secondary">
 {t("resultAmount", { amount: amountLabel })}
 </p>
 ) : null}
 {detail && state !== "error" && state !== "loading" ? (
 <p className="text-xs text-muted-ink">{detail}</p>
 ) : null}

 <div className="flex flex-col sm:flex-row gap-3 mt-4 w-full sm:w-auto">
 <BaseLink href="/plans" className="w-full sm:w-auto">
 <Button className="h-11 w-full bg-violet-600 font-bold text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] hover:bg-violet-500">
 {t("backToPlans")}
 </Button>
 </BaseLink>
 {state === "failed" || state === "error" ? (
 <BaseLink href="/plans/payment" className="w-full sm:w-auto">
 <Button className="h-11 w-full border border-line-accent bg-transparent font-bold text-ink hover:bg-violet-500/10">
 {t("tryAgain")}
 </Button>
 </BaseLink>
 ) : null}
 </div>
 </div>
 </main>
 </>
 );
};

const PaymentResultPageFallback = () => (
 <main className="min-h-dvh pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto flex items-center justify-center text-subtle dark:text-muted-ink">
 <Loader2 className="w-6 h-6 animate-spin" aria-hidden />
 </main>
);

const PaymentResultPage = () => (
 <Suspense fallback={<PaymentResultPageFallback />}>
 <PaymentResultPageContent />
 </Suspense>
);

export default PaymentResultPage;
