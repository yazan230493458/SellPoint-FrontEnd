"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../components/freelance/FreelanceShell";
import { apiRequest } from "@/lib/api";
import { formatMoney } from "@/lib/format-price";

const EarningsPage = () => {
 const t = useTranslations("Freelance");
 const [data, setData] = useState<{ earned: string; note: string; payments: Array<{ id: number; status: string; amount: string; sellerAmount: string }> } | null>(null);
 const [error, setError] = useState("");
 const [loaded, setLoaded] = useState(false);

 useEffect(() => {
 void apiRequest<NonNullable<typeof data>>("/api/freelance/earnings")
 .then((result) => { setData(result); setError(""); setLoaded(true); })
 .catch(() => { setError(t("loadFailed")); setLoaded(true); });
 }, [t]);

 const paymentStatus = (status: string) => {
 if (status === "COMPLETED") return t("statusPaid");
 if (status === "REFUND_REQUESTED") return t("statusRefundRequested");
 if (status === "REFUNDED") return t("statusRefunded");
 return status;
 };

 return (
 <FreelanceShell requireAuth returnPath="/freelance/earnings" title={t("earnings")} subtitle={t("earningsSubtitle")}>
 {!loaded ? <div className="h-32 animate-pulse bg-raised" /> : null}
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 <div className="border border-line bg-surface p-5">
 <p className="text-2xl font-semibold">{formatMoney(data?.earned ?? "0")}</p>
 <p className="mt-2 text-sm text-ink-secondary">{t("paymentNote")}</p>
 </div>
 {loaded && !error && (data?.payments.length ?? 0) === 0 ? <p className="border border-line bg-surface p-6 text-sm">{t("emptyEarnings")}</p> : null}
 {data?.payments.map((payment) => (
 <div key={payment.id} className="flex justify-between border border-line bg-surface p-4 text-sm">
 <span>{paymentStatus(payment.status)}</span>
 <span>{formatMoney(payment.sellerAmount)}</span>
 </div>
 ))}
 </FreelanceShell>
 );
};

export default EarningsPage;
