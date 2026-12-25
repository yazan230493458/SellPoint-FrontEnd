"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import Header from "../../components/main/Header";
import RequestForm, { type RequestFormValues } from "../../components/main/requests/RequestForm";
import RequestStatusBadge from "../../components/main/requests/RequestStatusBadge";
import GreatInput from "../../components/ui/GreatInput";
import NoteInput from "../../components/ui/NoteInput";
import BaseButton from "../../components/ui/BaseButton";
import BaseLink from "../../components/ui/BaseLink";
import { apiRequest, ApiError, assetUrl } from "@/lib/api";
import { loginHref } from "@/lib/auth-return";
import { formatPrice } from "@/lib/format-price";
import { isSafeImageSrc } from "@/lib/safe-href";
import { useSessionGate } from "@/lib/use-hydrated";
import { useCatalogLabel } from "@/lib/use-catalog-label";
import { useUserStore } from "@/store/user.store";
import type { MarketplaceRequest, RequestOffer } from "@/lib/requests";

const RequestDetailsPage = () => {
 const t = useTranslations("RequestDetailsPage");
 const catalogLabel = useCatalogLabel();
 const params = useParams();
 const id = String(params?.id ?? "");
 const { pending, isAuthenticated } = useSessionGate();
 const username = useUserStore((state) => state.user?.settings.account.username?.trim() ?? "");
 const [request, setRequest] = useState<MarketplaceRequest | null>(null);
 const [offers, setOffers] = useState<RequestOffer[]>([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");
 const [editing, setEditing] = useState(false);
 const [saving, setSaving] = useState(false);
 const [offerAmount, setOfferAmount] = useState("");
 const [offerDescription, setOfferDescription] = useState("");
 const [offerTime, setOfferTime] = useState("");
 const [actionError, setActionError] = useState("");
 const [values, setValues] = useState<RequestFormValues | null>(null);

 const load = async () => {
 try {
 const result = await apiRequest<{ request: MarketplaceRequest }>(`/api/requests/${id}`);
 setRequest(result.request);
 setValues({
 title: result.request.title,
 description: result.request.description,
 requirements: result.request.requirements,
 category: result.request.category,
 selectedCountry: result.request.selectedCountry,
 selectedCity: result.request.selectedCity,
 budgetMin: result.request.budgetMin,
 budgetMax: result.request.budgetMax,
 currency: result.request.currency,
 acceptTerms: true,
 });
 if (result.request.isOwner) {
 const offerResult = await apiRequest<{ offers: RequestOffer[] }>(
 `/api/requests/${id}/offers`,
 );
 setOffers(offerResult.offers);
 } else {
 setOffers([]);
 }
 } catch (reason: unknown) {
 setRequest(null);
 setError(reason instanceof ApiError && reason.status === 404 ? t("notFound") : t("loadFailed"));
 } finally {
 setLoading(false);
 }
 };

 useEffect(() => {
 if (!id) return;
 let active = true;
 void apiRequest<{ request: MarketplaceRequest }>(`/api/requests/${id}`)
 .then(async (result) => {
 if (!active) return;
 setRequest(result.request);
 setValues({
 title: result.request.title,
 description: result.request.description,
 requirements: result.request.requirements,
 category: result.request.category,
 selectedCountry: result.request.selectedCountry,
 selectedCity: result.request.selectedCity,
 budgetMin: result.request.budgetMin,
 budgetMax: result.request.budgetMax,
 currency: result.request.currency,
 acceptTerms: true,
 });
 if (result.request.isOwner) {
 const offerResult = await apiRequest<{ offers: RequestOffer[] }>(
 `/api/requests/${id}/offers`,
 );
 if (active) setOffers(offerResult.offers);
 } else if (active) {
 setOffers([]);
 }
 setError("");
 })
 .catch((reason: unknown) => {
 if (!active) return;
 setRequest(null);
 setError(reason instanceof ApiError && reason.status === 404 ? t("notFound") : t("loadFailed"));
 })
 .finally(() => {
 if (active) setLoading(false);
 });
 return () => {
 active = false;
 };
 }, [id, t]);

 const submitOffer = async () => {
 setActionError("");
 try {
 await apiRequest(`/api/requests/${id}/offers`, {
 method: "POST",
 body: {
 amount: Number(offerAmount),
 description: offerDescription.trim(),
 estimatedTime: offerTime.trim(),
 },
 });
 await load();
 } catch {
 setActionError(t("offerFailed"));
 }
 };

 const saveEdit = async (formValues: RequestFormValues) => {
 setSaving(true);
 setActionError("");
 try {
 await apiRequest(`/api/requests/${id}`, {
 method: "PATCH",
 body: {
 title: formValues.title.trim(),
 description: formValues.description.trim(),
 requirements: formValues.requirements.trim(),
 category: formValues.category,
 selectedCountry: formValues.selectedCountry,
 selectedCity: formValues.selectedCity,
 budgetMin: Number(formValues.budgetMin),
 budgetMax: Number(formValues.budgetMax),
 currency: formValues.currency,
 },
 });
 setEditing(false);
 await load();
 } catch {
 setActionError(t("saveFailed"));
 } finally {
 setSaving(false);
 }
 };

 const closeRequest = async (status: "CLOSED" | "CANCELLED") => {
 setActionError("");
 try {
 await apiRequest(`/api/requests/${id}/close`, { method: "PATCH", body: { status } });
 await load();
 } catch {
 setActionError(status === "CANCELLED" ? t("cancelFailed") : t("closeFailed"));
 }
 };

 const decideOffer = async (offerId: number, action: "accept" | "reject") => {
 setActionError("");
 try {
 await apiRequest(`/api/request-offers/${offerId}/${action}`, { method: "PATCH" });
 await load();
 } catch {
 setActionError(t("offerActionFailed"));
 }
 };

 const removeAttachment = async (attachmentId: number) => {
 setActionError("");
 try {
 await apiRequest(`/api/requests/${id}/attachments/${attachmentId}`, { method: "DELETE" });
 await load();
 } catch {
 setActionError(t("attachmentFailed"));
 }
 };

 const uploadMore = async (fileList: FileList | null) => {
 if (!fileList || fileList.length === 0) return;
 const form = new FormData();
 Array.from(fileList)
 .slice(0, 8)
 .forEach((file) => form.append("images", file));
 setActionError("");
 try {
 await apiRequest(`/api/requests/${id}/attachments`, { method: "POST", formData: form });
 await load();
 } catch {
 setActionError(t("attachmentFailed"));
 }
 };

 if (loading || pending) {
 return (
 <>
 <Header />
 <main className="sp-page-gutter mt-30 flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
 <div className="h-10 w-48 animate-pulse border border-line bg-surface" />
 </main>
 </>
 );
 }

 if (error || !request) {
 return (
 <>
 <Header />
 <main className="sp-page-gutter mt-30 flex min-h-dvh items-center justify-center bg-canvas">
 <div className="border border-line-accent bg-surface p-8 text-center">
 <p>{error || t("notFound")}</p>
 <BaseLink href="/requests" className="mt-4 inline-flex text-sm font-semibold text-violet-500">
 {t("back")}
 </BaseLink>
 </div>
 </main>
 </>
 );
 }

 const canOffer =
 isAuthenticated &&
 !request.isOwner &&
 request.status === "OPEN" &&
 request.myOffer?.status !== "PENDING" &&
 request.myOffer?.status !== "ACCEPTED";

 return (
 <>
 <Header />
 <main className="sp-page-gutter mt-30 flex min-h-dvh flex-col items-center bg-canvas pb-16 text-ink">
 <section className="flex w-full max-w-5xl flex-col gap-6 py-6">
 <div className="flex flex-wrap items-start justify-between gap-3">
 <div>
 <p className="text-sm text-subtle">{catalogLabel(request.category)}</p>
 <h1 className="text-3xl font-extrabold tracking-tight">{request.title}</h1>
 </div>
 <RequestStatusBadge status={request.status} />
 </div>

 {editing && values ? (
 <RequestForm
 values={values}
 onChange={setValues}
 onSubmit={(formValues) => void saveEdit(formValues)}
 submitting={saving}
 submitLabel={t("save")}
 showTerms={false}
 />
 ) : (
 <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
 <div className="flex flex-col gap-4 border border-line-accent bg-surface p-5">
 <p className="whitespace-pre-wrap text-sm leading-relaxed">{request.description}</p>
 {request.requirements ? (
 <div>
 <h2 className="font-semibold">{t("requirements")}</h2>
 <p className="mt-1 whitespace-pre-wrap text-sm text-subtle">{request.requirements}</p>
 </div>
 ) : null}
 <p className="text-sm">
 {request.selectedCity}, {request.selectedCountry}
 </p>
 <p className="text-lg font-semibold">
 {formatPrice(request.budgetMin)} – {formatPrice(request.budgetMax)} {request.currency}
 </p>
 {request.attachments.length > 0 ? (
 <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
 {request.attachments.map((attachment) => {
 const src = assetUrl(attachment.url);
 if (!isSafeImageSrc(src)) return null;
 return (
 <div key={attachment.id} className="relative aspect-video overflow-hidden border border-line">
 <Image src={src} alt="" fill unoptimized className="object-cover" />
 {request.isOwner && request.status === "OPEN" ? (
 <BaseButton
 type="button"
 className="absolute end-2 top-2 bg-canvas/90 px-2 py-1 text-xs"
 onClick={() => void removeAttachment(attachment.id)}
 >
 {t("removeAttachment")}
 </BaseButton>
 ) : null}
 </div>
 );
 })}
 </div>
 ) : null}
 {request.isOwner && request.status === "OPEN" ? (
 <input
 type="file"
 accept="image/jpeg,image/png,image/webp"
 multiple
 onChange={(event) => void uploadMore(event.target.files)}
 className="text-sm"
 />
 ) : null}
 </div>
 <aside className="flex flex-col gap-3 border border-line-accent bg-surface p-5">
 <h2 className="font-semibold">{t("owner")}</h2>
 <p>
 {request.owner?.firstName} {request.owner?.lastName}
 </p>
 {request.owner?.username ? (
 <BaseLink href={`/profile/${request.owner.username}`} className="text-sm text-violet-500">
 @{request.owner.username}
 </BaseLink>
 ) : null}
 {request.isOwner && request.status === "OPEN" ? (
 <div className="mt-2 flex flex-col gap-2">
 <BaseButton
 type="button"
 className="border border-line px-3 py-2 text-sm"
 onClick={() => setEditing(true)}
 >
 {t("edit")}
 </BaseButton>
 <BaseButton
 type="button"
 className="border border-line px-3 py-2 text-sm"
 onClick={() => void closeRequest("CLOSED")}
 >
 {t("close")}
 </BaseButton>
 <BaseButton
 type="button"
 className="border border-line px-3 py-2 text-sm"
 onClick={() => void closeRequest("CANCELLED")}
 >
 {t("cancel")}
 </BaseButton>
 </div>
 ) : null}
 {isAuthenticated && username && !request.isOwner && request.owner?.username ? (
 <BaseLink
 href={`/my-chat/${encodeURIComponent(username)}?with=${encodeURIComponent(request.owner.username)}`}
 className="border border-line px-3 py-2 text-center text-sm"
 >
 {t("messageOwner")}
 </BaseLink>
 ) : null}
 {request.isOwner && username
 ? offers
 .filter((offer) => offer.status === "ACCEPTED" && offer.seller?.username)
 .map((offer) => (
 <BaseLink
 key={offer.id}
 href={`/my-chat/${encodeURIComponent(username)}?with=${encodeURIComponent(offer.seller?.username ?? "")}`}
 className="border border-line px-3 py-2 text-center text-sm"
 >
 {t("messageSeller")}
 </BaseLink>
 ))
 : null}
 </aside>
 </div>
 )}

 {request.myOffer ? (
 <div className="border border-line-accent bg-surface p-5">
 <h2 className="font-semibold">{t("yourOffer")}</h2>
 <p className="mt-2 text-sm">
 {formatPrice(request.myOffer.amount)} {request.currency} · {request.myOffer.estimatedTime}
 </p>
 <div className="mt-2">
 <RequestStatusBadge status={request.myOffer.status} />
 </div>
 </div>
 ) : null}

 {canOffer ? (
 <div className="flex flex-col gap-3 border border-line-accent bg-surface p-5">
 <h2 className="text-xl font-bold">{t("submitOffer")}</h2>
 <GreatInput
 id="offer-amount"
 label={t("amount")}
 value={offerAmount}
 onChange={(event) => setOfferAmount(event.target.value)}
 />
 <NoteInput
 id="offer-description"
 label={t("offerDescription")}
 value={offerDescription}
 onChange={(event) => setOfferDescription(event.target.value)}
 />
 <GreatInput
 id="offer-time"
 label={t("estimatedTime")}
 value={offerTime}
 onChange={(event) => setOfferTime(event.target.value)}
 />
 <BaseButton
 type="button"
 className="h-11 bg-violet-600 px-5 text-sm font-semibold text-white hover:bg-violet-500"
 onClick={() => void submitOffer()}
 >
 {t("sendOffer")}
 </BaseButton>
 </div>
 ) : null}

 {!isAuthenticated && request.status === "OPEN" ? (
 <BaseLink
 href={loginHref(`/requests/${request.id}`)}
 className="inline-flex w-fit bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
 >
 {t("loginToOffer")}
 </BaseLink>
 ) : null}

 {request.isOwner ? (
 <div className="border border-line-accent bg-surface p-5">
 <h2 className="text-xl font-bold">{t("receivedOffers")}</h2>
 {offers.length === 0 ? (
 <p className="mt-3 text-sm text-subtle">{t("noOffers")}</p>
 ) : (
 <ul className="mt-4 flex flex-col gap-3">
 {offers.map((offer) => (
 <li key={offer.id} className="border border-line p-4">
 <div className="flex flex-wrap items-center justify-between gap-2">
 <p className="font-semibold">
 {offer.seller?.firstName} {offer.seller?.lastName}
 </p>
 <RequestStatusBadge status={offer.status} />
 </div>
 <p className="mt-2 text-sm">
 {formatPrice(offer.amount)} {request.currency} · {offer.estimatedTime}
 </p>
 <p className="mt-2 text-sm text-subtle">{offer.description}</p>
 {offer.status === "PENDING" && request.status === "OPEN" ? (
 <div className="mt-3 flex gap-2">
 <BaseButton
 type="button"
 className="bg-violet-600 px-3 py-2 text-xs font-semibold text-white"
 onClick={() => void decideOffer(offer.id, "accept")}
 >
 {t("accept")}
 </BaseButton>
 <BaseButton
 type="button"
 className="border border-line px-3 py-2 text-xs font-semibold"
 onClick={() => void decideOffer(offer.id, "reject")}
 >
 {t("reject")}
 </BaseButton>
 </div>
 ) : null}
 </li>
 ))}
 </ul>
 )}
 </div>
 ) : null}

 {actionError ? <p className="text-sm text-red-500">{actionError}</p> : null}
 </section>
 </main>
 </>
 );
};

export default RequestDetailsPage;
