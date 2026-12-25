"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../../components/freelance/FreelanceShell";
import BaseLink from "../../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";

const PaymentResultPage = () => {
 const t = useTranslations("Freelance");
 const search = useSearchParams();
 const paymentId = search.get("paymentId");
 const providerPaymentId = search.get("id");
 const [remoteStatus, setRemoteStatus] = useState("");
 const status = !paymentId ? t("paymentMissing") : remoteStatus || t("verifying");

 useEffect(() => {
 if (!paymentId) return;
 void apiRequest<{ verified: boolean; payment: { status: string } | null }>("/api/freelance/payments/verify", {
 method: "POST",
 body: {
 paymentId: Number(paymentId),
 ...(providerPaymentId ? { providerPaymentId } : {}),
 },
 }).then((result) => {
 setRemoteStatus(result.verified ? t("paymentVerified") : t("paymentPending"));
 }).catch((err: Error) => setRemoteStatus(err.message));
 }, [paymentId, providerPaymentId, t]);

 return (
 <FreelanceShell requireAuth returnPath="/freelance/payment/result" title={t("paymentResult")} subtitle={status}>
 <p className="border border-line bg-surface p-4 text-sm">{t("paymentNote")}</p>
 <BaseLink href="/freelance/orders">{t("orders")}</BaseLink>
 </FreelanceShell>
 );
};

export default PaymentResultPage;
