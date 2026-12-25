"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import Header from "../components/main/Header";
import RequestStatusBadge from "../components/main/requests/RequestStatusBadge";
import BaseButton from "../components/ui/BaseButton";
import BaseLink from "../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { loginHref } from "@/lib/auth-return";
import { formatPrice } from "@/lib/format-price";
import { useSessionGate } from "@/lib/use-hydrated";
import { requestHref, type MarketplaceRequest } from "@/lib/requests";

const MyRequestsPage = () => {
 const t = useTranslations("MyRequestsPage");
 const router = useRouter();
 const { pending, isAuthenticated } = useSessionGate();
 const [requests, setRequests] = useState<MarketplaceRequest[]>([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");

 useEffect(() => {
 if (pending) return;
 if (!isAuthenticated) {
 router.replace(loginHref("/my-requests"));
 return;
 }
 void apiRequest<{ requests: MarketplaceRequest[] }>("/api/requests/mine")
 .then((result) => setRequests(result.requests))
 .catch(() => {
 setError(t("loadFailed"));
 })
 .finally(() => setLoading(false));
 }, [pending, isAuthenticated, router, t]);

 const closeRequest = async (id: number, status: "CLOSED" | "CANCELLED") => {
 try {
 await apiRequest(`/api/requests/${id}/close`, { method: "PATCH", body: { status } });
 const result = await apiRequest<{ requests: MarketplaceRequest[] }>("/api/requests/mine");
 setRequests(result.requests);
 setError("");
 } catch {
 setError(t("actionFailed"));
 }
 };

 const deleteRequest = async (id: number) => {
 try {
 await apiRequest(`/api/requests/${id}`, { method: "DELETE" });
 setRequests((current) => current.filter((item) => item.id !== id));
 setError("");
 } catch {
 setError(t("loadFailed"));
 }
 };

 if (pending || loading) {
 return (
 <div className="flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
 <div className="h-10 w-40 animate-pulse border border-line bg-surface" />
 </div>
 );
 }

 return (
 <>
 <Header />
 <main className="sp-page-gutter mt-30 flex min-h-dvh flex-col items-center bg-canvas pb-16 text-ink">
 <section className="flex w-full max-w-5xl flex-col gap-6 py-6">
 <div className="flex flex-wrap items-center justify-between gap-3">
 <div>
 <h1 className="text-3xl font-extrabold">{t("title")}</h1>
 <p className="text-sm text-subtle">{t("subtitle")}</p>
 </div>
 <BaseLink
 href="/requests/create"
 className="bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
 >
 {t("create")}
 </BaseLink>
 </div>
 {error ? <p className="text-sm text-red-500">{error}</p> : null}
 {requests.length === 0 ? (
 <div className="border border-line-accent bg-surface p-10 text-center">
 <p>{t("empty")}</p>
 </div>
 ) : (
 <ul className="flex flex-col gap-3">
 {requests.map((request) => (
 <li key={request.id} className="border border-line-accent bg-surface p-4">
 <div className="flex flex-wrap items-center justify-between gap-2">
 <BaseLink href={requestHref(request.id)} className="text-lg font-bold">
 {request.title}
 </BaseLink>
 <RequestStatusBadge status={request.status} />
 </div>
 <p className="mt-2 text-sm text-subtle">
 {formatPrice(request.budgetMin)} – {formatPrice(request.budgetMax)} {request.currency}
 </p>
 <p className="mt-1 text-sm text-subtle">
 {t("offers", { count: request.offerCount ?? 0 })}
 </p>
 <div className="mt-3 flex flex-wrap gap-2">
 <BaseLink href={requestHref(request.id)} className="border border-line px-3 py-2 text-xs font-semibold">
 {t("viewOffers")}
 </BaseLink>
 {request.status === "OPEN" ? (
 <>
 <BaseLink href={requestHref(request.id)} className="border border-line px-3 py-2 text-xs font-semibold">
 {t("edit")}
 </BaseLink>
 <BaseButton
 type="button"
 className="border border-line px-3 py-2 text-xs font-semibold"
 onClick={() => void closeRequest(request.id, "CLOSED")}
 >
 {t("close")}
 </BaseButton>
 <BaseButton
 type="button"
 className="border border-line px-3 py-2 text-xs font-semibold"
 onClick={() => void closeRequest(request.id, "CANCELLED")}
 >
 {t("cancel")}
 </BaseButton>
 </>
 ) : null}
 <BaseButton
 type="button"
 className="border border-line px-3 py-2 text-xs font-semibold"
 onClick={() => void deleteRequest(request.id)}
 >
 {t("delete")}
 </BaseButton>
 </div>
 </li>
 ))}
 </ul>
 )}
 </section>
 </main>
 </>
 );
};

export default MyRequestsPage;
