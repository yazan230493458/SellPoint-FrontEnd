"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCatalogLabel } from "@/lib/use-catalog-label";
import { useAdStore, type Steps } from "@/store/ad.store";
import { apiRequest, ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format-price";
import { toAdSteps, type ApiAd } from "@/lib/ads";
import { useUserStore } from "@/store/user.store";
import { useAlertStore } from "@/store/alert.store";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import Header from "../components/main/Header";
import SubStudy from "../components/ui/SubStudy";
import Alert from "../components/ui/Alert";
import {
 ShoppingBag,
 Plus,
 ExternalLink,
 Edit,
 Trash2,
 Tag,
 MapPin,
 Phone,
 DollarSign,
} from "lucide-react";
import Button from "../components/ui/Button";
import { redirect } from "next/navigation";
import { useSessionGate } from "@/lib/use-hydrated";

const MyAds = () => {
 const t = useTranslations("MyAds");
 const catalogLabel = useCatalogLabel();
 const rawAds = useAdStore((state) => state.ads);
 const setAds = useAdStore((state) => state.setAds);
 const removeAd = useAdStore((state) => state.removeAd);
 const isAuthenticated = useUserStore((state) => state.isAuthenticated);
 const sessionReady = useUserStore((state) => state.sessionReady);
 const { pending, isAuthenticated: sessionAuthenticated } = useSessionGate();
 const { setTitle, setDescription, onOpen } = useAlertStore();
 const [boostUsage, setBoostUsage] = useState<{ remaining: number; limit: number } | null>(null);
 const [analytics, setAnalytics] = useState<{
 totals: { views: number; likes: number; comments: number };
 ads: Array<{ id: number; views: number; likes: number; comments: number }>;
 } | null>(null);
 const [receivedOffers, setReceivedOffers] = useState<Array<{ id: number; amount: string; status: string; adName: string | null }>>([]);

 useEffect(() => {
 if (!sessionReady || !isAuthenticated) return;
 void apiRequest<{ remaining: number; limit: number }>("/api/boosts/usage")
 .then(setBoostUsage)
 .catch(() => setBoostUsage(null));
 void apiRequest<{
 totals: { views: number; likes: number; comments: number };
 ads: Array<{ id: number; views: number; likes: number; comments: number }>;
 }>("/api/analytics/ads")
 .then(setAnalytics)
 .catch(() => setAnalytics(null));
 void apiRequest<{ received: Array<{ id: number; amount: string; status: string; adName: string | null }> }>("/api/offers")
 .then((result) => setReceivedOffers(result.received.filter((offer) => offer.status === "PENDING")))
 .catch(() => setReceivedOffers([]));
 }, [isAuthenticated, sessionReady]);

 const myAds = useMemo(() => {
 return (rawAds as Steps[]) || [];
 }, [rawAds]);

 const showAlert = (titleText: string, descriptionText: string) => {
 if (setTitle) setTitle(titleText);
 if (setDescription) setDescription(descriptionText);
 if (onOpen) onOpen();
 };

 useEffect(() => {
 if (!sessionReady || !isAuthenticated) return;
 void apiRequest<{ ads: ApiAd[] }>("/api/get-ads")
 .then((result) => setAds(result.ads.map(toAdSteps)))
 .catch(() => undefined);
 }, [isAuthenticated, sessionReady, setAds]);

 const handleToggleAd = (id: number, isActive: boolean, name: string) => {
 void apiRequest(`/api/ads/${id}/status`, { method: "PATCH", body: { isActive: !isActive } })
 .then(() => {
 setAds((rawAds as Steps[]).map((ad) => (ad.id === id ? { ...ad, isActive: !isActive } : ad)));
 showAlert(
 !isActive ? t("activatedTitle") : t("deactivatedTitle"),
 t(!isActive ? "activatedDescription" : "deactivatedDescription", { name }),
 );
 })
 .catch((error: unknown) => {
 const message = error instanceof ApiError ? error.message : t("statusFailed");
 showAlert(t("statusFailed"), message);
 });
 };

 const handleDeleteAd = (
 e: React.MouseEvent<HTMLButtonElement>,
 id: number,
 name: string,
 ) => {
 e.preventDefault();
 e.stopPropagation();
 void apiRequest("/api/remove-ad", { method: "POST", body: { adID: id }, })
 .then(() => {
 removeAd(id);
 showAlert(t("deletedTitle"), t("deletedDescription", { name }));
 })
 .catch(() => undefined);
 };

 if (pending) {
 return (
 <div className="flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
 <div className="h-10 w-40 animate-pulse border border-line-accent bg-surface motion-reduce:animate-none" />
 </div>
 );
 }
 if (sessionReady && !sessionAuthenticated) {
 redirect("/log-in");
 }

 return (
 <>
 <Alert />
 <Header />
 <main className="sp-page-gutter min-h-dvh mt-30 flex flex-col items-center pb-16 space-y-6 bg-canvas text-ink transition-colors duration-200">
 <section className="w-full max-w-7xl flex flex-col space-y-6">
 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-line dark:border-line">
 <div className="flex flex-col space-y-1">
 <h1 className="text-3xl font-extrabold tracking-tight text-ink flex items-center gap-2.5">
 <ShoppingBag className="w-8 h-8 text-ink" />
 <span>{t("title")}</span>
 </h1>
 <p className="text-sm text-subtle dark:text-muted-ink font-medium">
 {t("subtitle")}
 </p>
 </div>

 <BaseLink
 href="/create-ad"
 className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white hover:bg-violet-500 shadow-[0_0_18px_rgba(124,58,237,0.28)] font-semibold text-sm transition-all duration-200 ease-in-out shadow-lg shadow-black/5 dark:shadow-black/10 shrink-0"
 >
 <Plus className="w-4 h-4 stroke-[3]" />
 <span>{t("createNewAd")}</span>
 </BaseLink>
 </div>

 <SubStudy classNameForBox="w-full flex justify-start items-center py-2" />

 {analytics ? (
 <p className="text-sm text-subtle">
 {t("analyticsSummary", {
 views: analytics.totals.views,
 likes: analytics.totals.likes,
 comments: analytics.totals.comments,
 })}
 </p>
 ) : null}
 {boostUsage && boostUsage.limit > 0 ? (
 <p className="text-sm text-subtle">
 {t("boostRemaining", { remaining: boostUsage.remaining, limit: boostUsage.limit })}
 </p>
 ) : null}
 {receivedOffers.length > 0 ? (
 <ul className="flex flex-col gap-2 text-sm">
 {receivedOffers.map((offer) => (
 <li key={offer.id} className="flex flex-wrap items-center justify-between gap-2 border border-line px-3 py-2 dark:border-line">
 <span>{offer.adName} · {offer.amount} SAR</span>
 <span className="flex gap-2">
 <Button type="button" className="h-9 bg-violet-600 px-3 text-xs font-semibold text-white hover:bg-violet-500" onClick={() => {
 void apiRequest(`/api/offers/${offer.id}/accept`, { method: "POST" }).then(() => {
 setReceivedOffers((current) => current.filter((item) => item.id !== offer.id));
 });
 }}>{t("acceptOffer")}</Button>
 <Button type="button" className="h-9 border border-line bg-transparent px-3 text-xs font-semibold text-ink-secondary hover:bg-violet-500/10" onClick={() => {
 void apiRequest(`/api/offers/${offer.id}/reject`, { method: "POST" }).then(() => {
 setReceivedOffers((current) => current.filter((item) => item.id !== offer.id));
 });
 }}>{t("rejectOffer")}</Button>
 </span>
 </li>
 ))}
 </ul>
 ) : null}

 {myAds.length === 0 ? (
 <div className="flex flex-col items-center justify-center p-16 bg-surface text-ink dark:bg-surface dark:text-ink border border-line-accent text-center gap-5 shadow-lg shadow-black/5 dark:shadow-black/10 my-10">
 <div className="p-4 bg-surface text-subtle dark:text-muted-ink">
 <ShoppingBag className="w-12 h-12" />
 </div>
 <div className="flex flex-col space-y-1.5 max-w-md">
 <h3 className="text-xl font-bold text-ink">
 {t("emptyTitle")}
 </h3>
 <p className="text-subtle dark:text-muted-ink text-sm font-medium leading-relaxed">
 {t("emptyDescription")}
 </p>
 </div>
 <BaseLink
 href="/create-ad"
 className="mt-2 inline-flex items-center gap-2 px-6 py-3 bg-violet-600 text-white hover:bg-violet-500 shadow-[0_0_18px_rgba(124,58,237,0.28)] font-semibold text-sm transition-all duration-200 ease-in-out shadow-lg shadow-black/5 dark:shadow-black/10"
 >
 <Plus className="w-4 h-4 stroke-[3]" />
 <span>{t("createYourAd")}</span>
 </BaseLink>
 </div>
 ) : (
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
 {myAds.map((ad) => {
 const adName = ad.step1?.adName || t("untitledAd");
 const adIdentifier = String(ad.id);
 const isActive = ad.isActive !== false;
 const adDescription = ad.step1?.description || "";
 const adImages = ad.step2?.images || [];
 const mainImage =
 adImages[ad.step2?.mainImageIndex] ||
 adImages[0] ||
 "/placeholder.png";
 const categoryText = ad.step2?.category
 ? catalogLabel(ad.step2.category)
 : t("general");
 const locationText = `${ad.step1?.selectedCity || ""}, ${
 ad.step1?.selectedCountry || ""
 }`;
 const priceDisplay =
 ad.step2?.showPrice && ad.step2?.price
 ? `${formatPrice(ad.step2.price)} ${t("currency")}`
 : t("priceOnRequest");

 return (
 <div
 key={`myad-${ad.id}`}
 className="flex flex-col overflow-hidden bg-surface text-ink dark:bg-surface dark:text-ink border group border-line-accent shadow-lg shadow-black/5 dark:shadow-black/10 transition-all duration-200 ease-in-out p-5 relative"
 >
 <div className="absolute top-7 end-7 z-10 flex items-center gap-1.5 bg-raised/80 px-3 py-1 text-xs font-semibold text-ink shadow-md backdrop-blur-md">
 <ShoppingBag className="w-3.5 h-3.5" />
 <span>{isActive ? t("statusActive") : t("statusInactive")}</span>
 </div>

 <div className="relative aspect-video w-full bg-surface overflow-hidden mb-4 border border-line-accent">
 <Image
 src={mainImage}
 alt={adName}
 fill
 unoptimized
 className="object-cover group-hover:scale-105 transition-all duration-200 ease-in-out"
 />
 </div>

 <div className="flex flex-col space-y-4 flex-1 justify-between">
 <div className="flex flex-col space-y-2">
 <span
 title={categoryText}
 className="text-xs font-semibold text-subtle dark:text-muted-ink uppercase tracking-wider truncate flex items-center gap-1.5"
 >
 <Tag className="w-3.5 h-3.5 shrink-0" />
 <span className="truncate">{categoryText}</span>
 </span>

 <h3
 title={adName}
 className="font-bold text-xl text-ink truncate"
 >
 {adName}
 </h3>

 <p
 title={adDescription}
 className="text-xs text-subtle dark:text-muted-ink line-clamp-2 leading-relaxed h-8"
 >
 {adDescription || t("noDescription")}
 </p>
 </div>

 <div className="flex flex-col space-y-2 pt-3 border-t border-line dark:border-line text-xs text-subtle dark:text-muted-ink">
 <div className="flex items-center justify-between font-extrabold text-sm text-ink">
 <span className="flex items-center gap-1">
 <DollarSign className="w-4 h-4 text-subtle dark:text-muted-ink shrink-0" />
 <span className="truncate">{priceDisplay}</span>
 </span>
 </div>

 {locationText.trim() !== "," && (
 <div className="flex items-center gap-2">
 <MapPin className="w-3.5 h-3.5 shrink-0" />
 <span title={locationText} className="truncate">
 {locationText}
 </span>
 </div>
 )}

 {ad.step1?.mobileNumber && (
 <div className="flex items-center gap-2">
 <Phone className="w-3.5 h-3.5 shrink-0" />
 <span className="truncate">
 {ad.step1.mobileNumber}
 </span>
 </div>
 )}
 </div>

 <div className="grid grid-cols-2 gap-2 pt-2">
 <BaseLink
 href={`/search/ad/${encodeURIComponent(adIdentifier)}`}
 className="flex items-center justify-center gap-1.5 h-10 px-4 bg-violet-600 text-white hover:bg-violet-500 shadow-[0_0_18px_rgba(124,58,237,0.28)] font-semibold text-xs transition-colors duration-200"
 >
 <ExternalLink className="w-3.5 h-3.5" />
 <span>{t("viewAd")}</span>
 </BaseLink>

 <BaseLink
 href={`/my-ads/edit/${ad.id}`}
 className="flex items-center justify-center gap-1.5 h-10 px-4 bg-surface text-ink hover:bg-raised dark:bg-raised dark:text-ink dark:hover:bg-raised font-semibold text-xs transition-colors duration-200"
 >
 <Edit className="w-3.5 h-3.5" />
 <span>{t("edit")}</span>
 </BaseLink>

 <Button
 type="button"
 onClick={() => handleToggleAd(ad.id, isActive, adName)}
 className="flex items-center justify-center gap-1.5 h-10 px-4 bg-surface text-ink hover:bg-raised font-semibold text-xs col-span-2"
 >
 {isActive ? t("deactivateAd") : t("activateAd")}
 </Button>

 {boostUsage && boostUsage.limit > 0 ? (
 <Button
 type="button"
 onClick={() => {
 void apiRequest(`/api/ads/${ad.id}/boost`, { method: "POST" })
 .then(() => {
 showAlert(t("boostedTitle"), t("boostedDescription", { name: adName }));
 void apiRequest<{ remaining: number; limit: number }>("/api/boosts/usage").then(setBoostUsage);
 })
 .catch((error: unknown) => {
 const message = error instanceof ApiError ? error.message : t("boostFailed");
 showAlert(t("boostedTitle"), message);
 });
 }}
 className="flex items-center justify-center gap-1.5 h-10 px-4 bg-amber-500/15 text-warning-fg hover:bg-amber-500/25 font-semibold text-xs"
 >
 {t("boostAd")}
 </Button>
 ) : null}

 <Button
 type="button"
 onClick={(e) => handleDeleteAd(e, ad.id, adName)}
 className="flex items-center justify-center gap-1.5 h-10 px-3 bg-red-500/15 text-danger-fg hover:bg-red-500/25 dark:bg-red-950/30 dark:text-danger-fg dark:hover:bg-red-900/40 border border-red-500/30 dark:border-red-900/50 font-semibold text-xs transition-colors duration-200 col-span-2 z-20"
 >
 <Trash2 className="w-3.5 h-3.5" />
 <span>{t("deleteAd")}</span>
 </Button>
 </div>
 </div>
 </div>
 );
 })}
 </div>
 )}
 </section>
 </main>
 </>
 );
};

export default MyAds;
