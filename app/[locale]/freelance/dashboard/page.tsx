"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../components/freelance/FreelanceShell";
import BaseLink from "../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";

const DashboardPage = () => {
 const t = useTranslations("Freelance");
 const [data, setData] = useState<{ services: number; buying: number; selling: number; projects: number; proposals: number; limits: { planName: string; serviceLimit: number; monthlyProposalLimit: number } } | null>(null);
 const [error, setError] = useState("");

 useEffect(() => {
 void apiRequest<NonNullable<typeof data>>("/api/freelance/dashboard").then(setData).catch(() => setError(t("loadFailed")));
 }, [t]);

 return (
 <FreelanceShell requireAuth returnPath="/freelance/dashboard" title={t("dashboard")} subtitle={t("dashboardSubtitle")}>
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 {!data && !error ? <div className="h-32 animate-pulse bg-raised" /> : null}
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
 <BaseLink href="/freelance/my-services" className="border border-line bg-surface p-5">{t("myServices")}: {data?.services ?? "—"}</BaseLink>
 <BaseLink href="/freelance/orders" className="border border-line bg-surface p-5">{t("buying")}: {data?.buying ?? "—"}</BaseLink>
 <BaseLink href="/freelance/orders" className="border border-line bg-surface p-5">{t("selling")}: {data?.selling ?? "—"}</BaseLink>
 <BaseLink href="/freelance/my-projects" className="border border-line bg-surface p-5">{t("projects")}: {data?.projects ?? "—"}</BaseLink>
 <BaseLink href="/freelance/proposals" className="border border-line bg-surface p-5">{t("proposals")}: {data?.proposals ?? "—"}</BaseLink>
 <div className="border border-line bg-surface p-5 text-sm">{data?.limits.planName} · {t("serviceLimit")}: {data?.limits.serviceLimit}</div>
 </div>
 </FreelanceShell>
 );
};

export default DashboardPage;
