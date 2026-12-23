"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import Header from "../components/main/Header";
import RequestStatusBadge from "../components/main/requests/RequestStatusBadge";
import GreatInput from "../components/ui/GreatInput";
import NoteInput from "../components/ui/NoteInput";
import BaseButton from "../components/ui/BaseButton";
import BaseLink from "../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { loginHref } from "@/lib/auth-return";
import { formatPrice } from "@/lib/format-price";
import { useSessionGate } from "@/lib/use-hydrated";
import { requestHref, type RequestOffer } from "@/lib/requests";

const MyRequestOffersPage = () => {
 const t = useTranslations("MyRequestOffersPage");
 const router = useRouter();
 const { pending, isAuthenticated } = useSessionGate();
 const [offers, setOffers] = useState<RequestOffer[]>([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");
 const [editingId, setEditingId] = useState<number | null>(null);
 const [amount, setAmount] = useState("");
 const [description, setDescription] = useState("");
 const [estimatedTime, setEstimatedTime] = useState("");

 const load = async () => {
 const result = await apiRequest<{ offers: RequestOffer[] }>("/api/request-offers/mine");
 setOffers(result.offers);
 };

 useEffect(() => {
 if (pending) return;
 if (!isAuthenticated) {
 router.replace(loginHref("/my-request-offers"));
 return;
 }
 let active = true;
 void apiRequest<{ offers: RequestOffer[] }>("/api/request-offers/mine")
 .then((result) => {
 if (active) setOffers(result.offers);
 })
 .catch(() => {
 if (active) setError(t("loadFailed"));
 })
 .finally(() => {
 if (active) setLoading(false);
 });
 return () => {
 active = false;
 };
 }, [pending, isAuthenticated, router, t]);

 const startEdit = (offer: RequestOffer) => {
 setEditingId(offer.id);
 setAmount(offer.amount);
 setDescription(offer.description);
 setEstimatedTime(offer.estimatedTime);
 };

 const saveEdit = async () => {
 if (!editingId) return;
 try {
 await apiRequest(`/api/request-offers/${editingId}`, {
 method: "PATCH",
 body: {
 amount: Number(amount),
 description: description.trim(),
 estimatedTime: estimatedTime.trim(),
 },
 });
 setEditingId(null);
 await load();
 setError("");
 } catch {
 setError(t("loadFailed"));
 }
 };

 const withdraw = async (id: number) => {
 try {
 await apiRequest(`/api/request-offers/${id}`, { method: "DELETE" });
 await load();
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
 <div>
 <h1 className="text-3xl font-extrabold">{t("title")}</h1>
 <p className="text-sm text-subtle">{t("subtitle")}</p>
 </div>
 {error ? <p className="text-sm text-red-500">{error}</p> : null}
 {offers.length === 0 ? (
 <div className="border border-line-accent bg-surface p-10 text-center">
 <p>{t("empty")}</p>
 <BaseLink href="/requests" className="mt-4 inline-flex text-sm font-semibold text-violet-500">
 {t("browse")}
 </BaseLink>
 </div>
 ) : (
 <ul className="flex flex-col gap-3">
 {offers.map((offer) => (
 <li key={offer.id} className="border border-line-accent bg-surface p-4">
 <div className="flex flex-wrap items-center justify-between gap-2">
 <BaseLink href={requestHref(offer.requestId)} className="text-lg font-bold">
 {offer.request?.title ?? t("request")}
 </BaseLink>
 <RequestStatusBadge status={offer.status} />
 </div>
 <p className="mt-2 text-sm">
 {formatPrice(offer.amount)} {offer.request?.currency ?? "SAR"} · {offer.estimatedTime}
 </p>
 <p className="mt-2 text-sm text-subtle">{offer.description}</p>
 {offer.request ? (
 <div className="mt-2">
 <RequestStatusBadge status={offer.request.status} />
 </div>
 ) : null}
 {editingId === offer.id ? (
 <div className="mt-3 flex flex-col gap-3">
 <GreatInput id={`edit-amount-${offer.id}`} label={t("amount")} value={amount} onChange={(event) => setAmount(event.target.value)} />
 <NoteInput id={`edit-description-${offer.id}`} label={t("description")} value={description} onChange={(event) => setDescription(event.target.value)} />
 <GreatInput id={`edit-time-${offer.id}`} label={t("estimatedTime")} value={estimatedTime} onChange={(event) => setEstimatedTime(event.target.value)} />
 <BaseButton type="button" className="bg-violet-600 px-3 py-2 text-sm text-white" onClick={() => void saveEdit()}>
 {t("save")}
 </BaseButton>
 </div>
 ) : offer.status === "PENDING" && offer.request?.status === "OPEN" ? (
 <div className="mt-3 flex gap-2">
 <BaseButton type="button" className="border border-line px-3 py-2 text-xs font-semibold" onClick={() => startEdit(offer)}>
 {t("edit")}
 </BaseButton>
 <BaseButton type="button" className="border border-line px-3 py-2 text-xs font-semibold" onClick={() => void withdraw(offer.id)}>
 {t("withdraw")}
 </BaseButton>
 </div>
 ) : null}
 </li>
 ))}
 </ul>
 )}
 </section>
 </main>
 </>
 );
};

export default MyRequestOffersPage;
