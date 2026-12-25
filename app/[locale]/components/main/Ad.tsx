"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useAdStore } from "@/store/ad.store";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useCatalogLabel } from "@/lib/use-catalog-label";
import Header from "./Header";
import Alert from "../ui/Alert";
import CsrfField from "../ui/CsrfField";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { useFavoritesStore } from "@/store/favorites.store";
import { useAlertStore } from "@/store/alert.store";
import { createBorder } from "@/lib/border";
import {
 MapPin,
 Tag,
 Phone,
 MessageCircle,
 Share2,
 Heart,
 ShieldCheck,
 Calendar,
 UserCheck,
 ChevronRight,
 Eye,
 ThumbsUp,
 ThumbsDown,
 CheckCircle2,
 Sparkles,
 ArrowLeft,
 Info,
 MessageSquare,
 Send,
 Flag,
 Pencil,
 Trash2,
} from "lucide-react";
import NormalButton from "../ui/BaseButton";
import Button from "../ui/Button";
import { useUserStore } from "@/store/user.store";
import { useHydrated } from "@/lib/use-hydrated";
import { cssUrl, isSafeImageSrc } from "@/lib/safe-href";
import { LTR_VALUE_INPUT_CLASS } from "@/lib/input-direction";
import { apiRequest } from "@/lib/api";
import { formatMoney, formatPrice } from "@/lib/format-price";
import { formatDate } from "@/lib/intl-format";
import { getLocaleIntl } from "@/i18n/locales";
import ReportDialog from "../ui/ReportDialog";
import { toAdSteps, type ApiAd } from "@/lib/ads";
import type { Steps } from "@/store/ad.store";

type ViewerReaction = "LIKE" | "DISLIKE" | null;

const formatRating = (value: number) =>
 Number.isFinite(value) ? value.toFixed(1) : "0.0";

const formatCreatedAt = (value: string, locale: string) => {
 const date = new Date(value);
 if (Number.isNaN(date.getTime())) return "";
 const day = String(date.getDate()).padStart(2, "0");
 const month = new Intl.DateTimeFormat(getLocaleIntl(locale), {
 month: "long",
 }).format(date);
 return `${day} ${month} ${date.getFullYear()}`;
};

function AdPhoto({
 src,
 alt,
 priority = false,
 className = "object-cover",
}: {
 src: string | undefined;
 alt: string;
 priority?: boolean;
 className?: string;
}) {
 const safe = isSafeImageSrc(src) ? src : "/placeholder.png";

 if (safe.startsWith("data:image/")) {
 return (
 <div
 role="img"
 aria-label={alt}
 className={`absolute inset-0 h-full w-full bg-cover bg-center ${className}`}
 style={{ backgroundImage: cssUrl(safe) }}
 />
 );
 }

 return (
 <Image
 src={safe}
 alt={alt}
 fill
 priority={priority}
 unoptimized
 className={className}
 />
 );
}

interface AdProps {
 query?: string;
 entityName?: string;
 onCommentAdded?: (commentText: string, commenterName: string) => void;
}

interface CommentItem {
 id: number;
 userId: number;
 author: string;
 text: string;
 date: string;
}

const Ad: React.FC<AdProps> = ({ entityName, onCommentAdded }) => {
 const t = useTranslations("AdPage");
 const locale = useLocale();
 const router = useRouter();
 const catalogLabel = useCatalogLabel();
 const { user, isAuthenticated } = useUserStore();
 const mounted = useHydrated();
 const ads = useAdStore((state) => state.ads);
 const { setTitle, setDescription, onOpen } = useAlertStore();

 const [comments, setComments] = useState<CommentItem[]>([]);
 const [newCommentText, setNewCommentText] = useState<string>("");
 const [remoteAd, setRemoteAd] = useState<Steps | null>(null);
 const [loadedName, setLoadedName] = useState<string | null>(null);
 const lookup = entityName && loadedName !== entityName ? "loading" : "done";
 const [viewCount, setViewCount] = useState<number | null>(null);
 const [likeCount, setLikeCount] = useState(0);
 const [dislikeCount, setDislikeCount] = useState(0);
 const [viewerReaction, setViewerReaction] = useState<ViewerReaction>(null);
 const [createdAt, setCreatedAt] = useState<string | null>(null);
 const [adRating, setAdRating] = useState(0);
 const [reacting, setReacting] = useState(false);
 const [featuredActive, setFeaturedActive] = useState(false);
 const [sellerId, setSellerId] = useState<number | null>(null);
 const [offerAmount, setOfferAmount] = useState("");
 const [offerMessage, setOfferMessage] = useState("");
 const [offerStatus, setOfferStatus] = useState("");
 const [editingId, setEditingId] = useState<number | null>(null);
 const [editText, setEditText] = useState("");
 const [reportTarget, setReportTarget] = useState<{ type: "AD" | "USER" | "COMMENT"; id: number } | null>(null);

 const currentAd = React.useMemo(() => {
 if (remoteAd) return remoteAd;
 if (!entityName) return ads[0];
 const decodedName = decodeURIComponent(entityName).toLowerCase();
 return ads.find((item) => {
 const uName = (item.username || "").toLowerCase();
 const aName = (item.step1?.adName || "").toLowerCase();
 return (
 uName === decodedName ||
 aName === decodedName ||
 item.id.toString() === decodedName
 );
 });
 }, [ads, entityName, remoteAd]);

 useEffect(() => {
 if (!entityName) return;
 let cancelled = false;
 const numeric = /^\d+$/.test(entityName);
 const path = numeric
 ? `/api/ads/${entityName}`
 : `/api/ads/lookup?name=${encodeURIComponent(decodeURIComponent(entityName))}`;
 void apiRequest<{ ad: ApiAd }>(path, { auth: false })
 .then(async (result) => {
 if (cancelled) return;
 setRemoteAd(toAdSteps(result.ad));
 setViewCount(result.ad.views ?? 0);
 setLikeCount(result.ad.likes ?? 0);
 setDislikeCount(result.ad.dislikes ?? 0);
 setViewerReaction(result.ad.viewerReaction ?? null);
 setCreatedAt(result.ad.createdAt ?? null);
 setAdRating(result.ad.rating ?? 0);
 setFeaturedActive(Boolean(result.ad.featuredActive));
 setSellerId(result.ad.userId ?? null);
 setLoadedName(entityName);
 void apiRequest<{ counted?: boolean }>(`/api/ads/${result.ad.id}/view`, {
 method: "POST",
 })
 .then((view) => {
 if (!cancelled && view.counted) {
 setViewCount((current) => (current ?? 0) + 1);
 }
 })
 .catch(() => undefined);
 const commentResult = await apiRequest<{
 comments: Array<{
 id: number;
 text: string;
 createdAt: string;
 user: { id: number; username: string };
 }>;
 }>(`/api/ads/${result.ad.id}/comments`, { auth: false });
 if (!cancelled) {
 setComments(
 commentResult.comments.map((comment) => ({
 id: comment.id,
 userId: comment.user.id,
 author: comment.user.username,
 text: comment.text,
 date: formatDate(comment.createdAt, locale),
 })),
 );
 }
 })
 .catch(() => {
 if (!cancelled) setLoadedName(entityName);
 });
 return () => {
 cancelled = true;
 };
 }, [entityName]);

 const [pickedImage, setPickedImage] = useState<{
 adId: string | number;
 index: number;
 } | null>(null);
 const [isCopied, setIsCopied] = useState<boolean>(false);

 const addFavorite = useFavoritesStore((state) => state.addFavorite);
 const removeFavorite = useFavoritesStore((state) => state.removeFavorite);
 const checkIsFavorite = useFavoritesStore((state) => state.isFavorite);

 const isFavorite = currentAd ? checkIsFavorite(currentAd.id) : false;
 const gallery = currentAd?.step2?.images ?? [];
 const preferredIndex = gallery[currentAd?.step2?.mainImageIndex ?? -1]
 ? (currentAd?.step2?.mainImageIndex ?? 0)
 : 0;
 const selectedImageIndex =
 pickedImage &&
 currentAd &&
 pickedImage.adId === currentAd.id &&
 gallery[pickedImage.index]
 ? pickedImage.index
 : preferredIndex;

 if (!mounted || (lookup === "loading" && !currentAd)) {
 return (
 <div className="flex min-h-dvh w-full flex-col bg-canvas">
 <Header />
 <div className="flex flex-1 items-center justify-center p-5 pt-32" aria-busy="true">
 {createBorder(
 <div className="h-64 w-full max-w-md animate-pulse bg-canvas p-10 motion-reduce:animate-none" />,
 )}
 </div>
 </div>
 );
 }

 if (!currentAd) {
 return (
 <div className="w-full min-h-screen flex flex-col bg-canvas text-ink">
 <Header />
 <div className="flex-1 flex items-center justify-center p-5 pt-32">
 {createBorder(
 <div className="flex flex-col items-center gap-5 text-center max-w-md p-10 bg-canvas">
 <div className="p-4 bg-red-500/10 text-red-500">
 <Info className="w-10 h-10" />
 </div>
 <h1 className="text-2xl font-bold">{t("notFoundTitle")}</h1>
 <p className="text-sm text-subtle dark:text-muted-ink">
 {t("notFoundDescription")}
 </p>
 <BaseLink
 href="/search"
 className="inline-flex items-center gap-2 bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] transition-colors hover:bg-violet-500"
 >
 <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
 <span>{t("backToSearch")}</span>
 </BaseLink>
 </div>,
 )}
 </div>
 </div>
 );
 }

 const { step1, step2, step3 } = currentAd;
 const ownerUsername = user?.settings.account.username?.trim() ?? "";
 const sellerName = currentAd.username?.trim() ?? "";
 const chatHref = !isAuthenticated
 ? "/log-in"
 : ownerUsername
 ? sellerName
 ? `/my-chat/${encodeURIComponent(ownerUsername)}?with=${encodeURIComponent(sellerName)}`
 : `/my-chat/${encodeURIComponent(ownerUsername)}`
 : "/settings/account";
 const phoneDigits = (step1?.mobileNumber ?? "").replace(/[^\d+]/g, "");
 const whatsAppDigits = (step1?.mobileNumber ?? "").replace(/\D/g, "");
 const phoneHref = phoneDigits ? `tel:${phoneDigits}` : "";
 const whatsAppHref = whatsAppDigits ? `https://wa.me/${whatsAppDigits}` : "";
 const imagesList =
 step2?.images && step2.images.length > 0
 ? step2.images
 : ["/placeholder.png"];
 const activeImage = imagesList[selectedImageIndex] || imagesList[0];

 const handleShare = () => {
 if (typeof window !== "undefined") {
 navigator.clipboard.writeText(window.location.href);
 setIsCopied(true);
 setTimeout(() => setIsCopied(false), 2000);
 }
 };

 const handleAddComment = (e: React.FormEvent) => {
 e.preventDefault();
 if (!newCommentText.trim() || !currentAd) return;
 if (!isAuthenticated) return;
 void apiRequest<{
 comment: { id: number; text: string; user: { id: number; username: string } };
 }>(`/api/ads/${currentAd.id}/comments`, {
 method: "POST",
 body: { text: newCommentText.trim() },
 })
 .then((result) => {
 setComments((prev) => [
 {
 id: result.comment.id,
 userId: result.comment.user.id,
 author: result.comment.user.username,
 text: result.comment.text,
 date: t("justNow"),
 },
 ...prev,
 ]);
 setNewCommentText("");
 onCommentAdded?.(result.comment.text, result.comment.user.username);
 })
 .catch(() => undefined);
 };

 const saveComment = (id: number) => {
 const text = editText.trim();
 if (!text) return;
 void apiRequest(`/api/comments/${id}`, { method: "PATCH", body: { text } })
 .then(() => {
 setComments((current) => current.map((item) => item.id === id ? { ...item, text } : item));
 setEditingId(null);
 })
 .catch(() => undefined);
 };

 const deleteComment = (id: number) => {
 void apiRequest(`/api/comments/${id}`, { method: "DELETE" })
 .then(() => setComments((current) => current.filter((item) => item.id !== id)))
 .catch(() => undefined);
 };

 const handleReaction = (reaction: Exclude<ViewerReaction, null>) => {
 if (!currentAd || reacting) return;
 if (!isAuthenticated) {
 router.push("/log-in");
 return;
 }
 setReacting(true);
 void apiRequest<{
 ad: { likes?: number; dislikes?: number; viewerReaction?: ViewerReaction };
 }>(`/api/ads/${currentAd.id}/reactions`, {
 method: "POST",
 body: { reaction },
 })
 .then((result) => {
 setLikeCount(result.ad.likes ?? 0);
 setDislikeCount(result.ad.dislikes ?? 0);
 setViewerReaction(result.ad.viewerReaction ?? null);
 })
 .catch(() => {
 if (setTitle) setTitle(t("reactionFailed"));
 if (setDescription) setDescription(t("reactionFailedDescription"));
 if (onOpen) onOpen();
 })
 .finally(() => setReacting(false));
 };

 const handleToggleFavorite = () => {
 if (!currentAd) return;
 if (isFavorite) {
 removeFavorite(currentAd.id);
 void apiRequest(`/api/favorites/${currentAd.id}`, {
 method: "DELETE",
 }).catch(() => undefined);
 if (setTitle) setTitle(t("removedTitle"));
 if (setDescription) setDescription(t("removedDescription"));
 if (onOpen) onOpen();
 } else {
 addFavorite({
 id: currentAd.id,
 title: step1?.adName || t("adTitle"),
 category: step2?.category ? catalogLabel(step2.category) : t("general"),
 price: formatMoney(step2?.price || 0, t("currency")),
 location: step1?.selectedCity
 ? `${step1.selectedCity}, ${step1.selectedCountry || ""}`
 : t("locationNotSpecified"),
 imageUrl: imagesList[0],
 href: `/search/ad/${currentAd.id}`,
 });
 void apiRequest("/api/favorites", {
 method: "POST",
 body: { adId: currentAd.id },
 }).catch(() => undefined);
 if (setTitle) setTitle(t("addedTitle"));
 if (setDescription) setDescription(t("addedDescription"));
 if (onOpen) onOpen();
 }
 };

 return (
 <div className="w-full min-h-screen flex flex-col bg-canvas text-ink transition-colors duration-200">
 <Header />
 <div className="fixed top-24 right-4 z-50">
 <Alert />
 </div>

 <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-32 pb-16 flex flex-col gap-8">
 <nav className="flex min-w-0 items-center gap-2 overflow-x-auto text-xs font-medium text-subtle md:text-sm dark:text-muted-ink">
 <BaseLink
 href="/"
 className="hover:text-ink dark:hover:text-ink transition-colors"
 >
 {t("home")}
 </BaseLink>
 <ChevronRight className="w-3.5 h-3.5" />
 <BaseLink
 href="/search"
 className="hover:text-ink dark:hover:text-ink transition-colors"
 >
 {t("ads")}
 </BaseLink>
 <ChevronRight className="w-3.5 h-3.5" />
 <span className="text-ink font-semibold truncate max-w-[200px]">
 {step1?.adName || t("adDetails")}
 </span>
 </nav>

 <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
 <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-8">
 {createBorder(
 <div className="flex flex-col gap-4 p-4 md:p-6 bg-canvas">
 <div className="relative aspect-video w-full overflow-hidden bg-surface dark:bg-canvas border border-line dark:border-line group">
 <AdPhoto
 src={activeImage}
 alt={step1?.adName || t("adImageAlt")}
 priority
 className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
 />

 {featuredActive ? (
 <div className="absolute top-4 start-4 flex items-center gap-2">
 <span className="px-3.5 py-1.5 bg-black/60 backdrop-blur-md text-white text-xs font-semibold border border-line flex items-center gap-1.5 shadow-lg">
 <Sparkles className="w-3.5 h-3.5 text-amber-400" />
 <span>{t("featured")}</span>
 </span>
 </div>
 ) : null}

 <div className="absolute top-4 end-4 flex items-center gap-2">
 <Button
 type="button"
 onClick={handleToggleFavorite}
 aria-label={
 isFavorite
 ? t("removeFromFavorites")
 : t("addToFavorites")
 }
 className="p-3 bg-surface/80 dark:bg-surface/80 backdrop-blur-md text-ink border border-line dark:border-line hover:scale-110 active:scale-95 transition-all shadow-lg"
 >
 <Heart
 className={`w-5 h-5 ${
 isFavorite
 ? "fill-red-500 text-red-500"
 : "text-ink"
 }`}
 />
 </Button>
 <Button
 type="button"
 onClick={handleShare}
 aria-label={t("share")}
 className="p-3 bg-surface/80 dark:bg-surface/80 backdrop-blur-md text-ink border border-line dark:border-line hover:scale-110 active:scale-95 transition-all shadow-lg relative"
 >
 <Share2 className="w-5 h-5 text-ink" />
 {isCopied && (
 <span className="absolute -bottom-8 right-1/2 translate-x-1/2 px-2.5 py-1 bg-surface text-ink text-[10px] whitespace-nowrap shadow-md">
 {t("copied")}
 </span>
 )}
 </Button>
 </div>
 </div>

 {imagesList.length > 1 && (
 <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none pt-2">
 {imagesList.map((img: string, idx: number) => (
 <Button
 key={idx}
 type="button"
 onClick={() => {
 if (!currentAd) return;
 setPickedImage({ adId: currentAd.id, index: idx });
 }}
 className={`relative w-20 h-20 md:w-24 md:h-24 overflow-hidden shrink-0 border-2 transition-all duration-300 ${
 selectedImageIndex === idx
 ? "border-violet-400 scale-105 shadow-md shadow-violet-500/20"
 : "border-transparent opacity-60 hover:opacity-100"
 }`}
 >
 <AdPhoto
 src={img}
 alt={t("thumbnailAlt", { index: idx + 1 })}
 className="object-cover"
 />
 </Button>
 ))}
 </div>
 )}
 </div>,
 )}

 {createBorder(
 <div className="p-6 md:p-8 bg-canvas flex flex-col gap-6">
 <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-line dark:border-line">
 <div className="flex items-center gap-2 text-xs md:text-sm font-semibold text-warning-fg dark:text-amber-400 px-3.5 py-1.5 bg-amber-500/10 border border-amber-500/20">
 <Tag className="w-4 h-4" />
 <span>
 {step2?.category
 ? catalogLabel(step2.category)
 : t("general")}
 </span>
 </div>

 <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-subtle dark:text-muted-ink font-medium">
 <div className="flex items-center gap-1.5">
 <Calendar className="w-4 h-4" />
 <time
 dateTime={createdAt ?? undefined}
 aria-label={
 createdAt
 ? t("postedOn", {
 date: formatCreatedAt(createdAt, locale),
 })
 : t("recentlyPosted")
 }
 >
 {createdAt
 ? formatCreatedAt(createdAt, locale)
 : t("recentlyPosted")}
 </time>
 </div>
 <div className="flex items-center gap-1.5">
 <Eye className="w-4 h-4" />
 <span>{t("views", { count: viewCount ?? 0 })}</span>
 </div>
 </div>
 </div>

 <div className="flex flex-col gap-3">
 <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-ink dark:text-ink leading-snug">
 {step1?.adName || t("adTitle")}
 </h1>
 {featuredActive ? (
 <span className="inline-flex w-fit items-center gap-1 border border-line-accent bg-violet-500/15 px-3 py-1 text-xs font-bold text-accent-fg">
 <Sparkles className="h-3.5 w-3.5" />
 {t("featuredAd")}
 </span>
 ) : null}

 <div className="flex items-center gap-2 text-sm text-subtle dark:text-muted-ink font-medium">
 <MapPin className="w-4 h-4 text-red-500" />
 <span>
 {step1?.selectedCity
 ? `${step1.selectedCity}, ${step1.selectedCountry || ""}`
 : t("locationNotSpecified")}
 </span>
 </div>

 <div className="flex flex-wrap items-center gap-2 pt-1">
 <Button
 type="button"
 onClick={() => handleReaction("LIKE")}
 disabled={reacting}
 aria-pressed={viewerReaction === "LIKE"}
 aria-label={t("like")}
 className={`inline-flex items-center gap-2 border px-3.5 py-2 text-sm font-semibold transition-colors disabled:opacity-60 ${
 viewerReaction === "LIKE"
 ? "border-violet-400/40 bg-violet-600 text-white"
 : "border-line bg-canvas text-ink-secondary hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 <ThumbsUp className="h-4 w-4" />
 <span>{t("likes", { count: likeCount })}</span>
 </Button>
 <Button
 type="button"
 onClick={() => handleReaction("DISLIKE")}
 disabled={reacting}
 aria-pressed={viewerReaction === "DISLIKE"}
 aria-label={t("dislike")}
 className={`inline-flex items-center gap-2 border px-3.5 py-2 text-sm font-semibold transition-colors disabled:opacity-60 ${
 viewerReaction === "DISLIKE"
 ? "border-violet-400/40 bg-violet-600 text-white"
 : "border-line bg-canvas text-ink-secondary hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 <ThumbsDown className="h-4 w-4" />
 <span>{t("dislikes", { count: dislikeCount })}</span>
 </Button>
 </div>
 </div>

 <div className="flex flex-col gap-3 pt-4 border-t border-line dark:border-line">
 <h3 className="text-lg font-bold text-ink flex items-center gap-2">
 <span>{t("descriptionTitle")}</span>
 </h3>
 <p className="text-sm md:text-base text-muted-ink dark:text-ink-secondary leading-relaxed whitespace-pre-line font-normal">
 {step1?.description || t("noDescription")}
 </p>
 </div>

 {currentAd && sellerId && String(user?.id) !== String(sellerId) ? (
 <form
 className="flex flex-col gap-3 border border-line p-4 dark:border-line"
 onSubmit={(event) => {
 event.preventDefault();
 if (!isAuthenticated) {
 router.push("/log-in");
 return;
 }
 void apiRequest("/api/offers", {
 method: "POST",
 body: {
 adId: currentAd.id,
 amount: Number(offerAmount),
 message: offerMessage,
 },
 })
 .then(() => {
 setOfferStatus(t("offerSent"));
 setOfferAmount("");
 setOfferMessage("");
 })
 .catch((reason: unknown) => {
 setOfferStatus(reason instanceof Error ? reason.message : t("offerFailed"));
 });
 }}
 >
 <h3 className="text-sm font-bold">{t("makeOffer")}</h3>
 <input
 type="number"
 dir="ltr"
 inputMode="decimal"
 min="1"
 step="0.01"
 required
 value={offerAmount}
 onChange={(event) => setOfferAmount(event.target.value)}
 placeholder={t("offerAmount")}
 className={`h-11 border border-line bg-surface px-3 text-sm dark:border-line dark:bg-canvas ${LTR_VALUE_INPUT_CLASS}`}
 />
 <input
 type="text"
 value={offerMessage}
 onChange={(event) => setOfferMessage(event.target.value)}
 placeholder={t("offerMessage")}
 className="h-11 border border-line bg-surface px-3 text-sm dark:border-line dark:bg-canvas"
 />
 <Button type="submit" className="h-11 bg-surface text-sm font-semibold text-ink dark:bg-surface dark:text-ink">
 {t("submitOffer")}
 </Button>
 {offerStatus ? <p className="text-xs text-subtle">{offerStatus}</p> : null}
 </form>
 ) : null}

 <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-6 border-t border-line dark:border-line">
 <div className="p-4 bg-canvas/50 border border-line dark:border-line flex flex-col gap-1">
 <span className="text-xs text-muted-ink font-medium">
 {t("preferredContact")}
 </span>
 <span className="text-sm font-bold capitalize text-ink-secondary dark:text-ink-secondary">
 {step3?.preferredContactMethod || t("phone")}
 </span>
 </div>

 <div className="p-4 bg-canvas/50 border border-line dark:border-line flex flex-col gap-1">
 <span className="text-xs text-muted-ink font-medium">
 {t("termsStatus")}
 </span>
 <span className="text-sm font-bold text-success-fg dark:text-emerald-400 flex items-center gap-1">
 <CheckCircle2 className="w-3.5 h-3.5" />
 <span>{t("accepted")}</span>
 </span>
 </div>

 <div className="p-4 bg-canvas/50 border border-line dark:border-line flex flex-col gap-1">
 <span className="text-xs text-muted-ink font-medium">
 {t("listingType")}
 </span>
 <span className="text-sm font-bold text-ink-secondary dark:text-ink-secondary">
 {t("directSale")}
 </span>
 </div>
 </div>
 </div>,
 )}

 {createBorder(
 <div className="p-6 md:p-8 bg-canvas flex flex-col gap-6">
 <div className="flex items-center gap-2 pb-4 border-b border-line dark:border-line">
 <MessageSquare className="w-5 h-5 text-ink" />
 <h3 className="text-lg font-bold text-ink">
 {t("comments", { count: comments.length })}
 </h3>
 </div>

 <form method="post" action="" onSubmit={handleAddComment} className="flex flex-col gap-3">
 <CsrfField />
 <div className="flex items-center gap-2">
 <input
 type="text"
 placeholder={t("commentPlaceholder")}
 aria-label={t("commentPlaceholder")}
 value={newCommentText}
 onChange={(e) => setNewCommentText(e.target.value)}
 className="flex-1 h-12 px-4 bg-canvas text-ink border border-line text-sm focus:outline-none placeholder:text-muted-ink"
 />
 <NormalButton
 type="submit"
 className="h-12 px-6 flex items-center justify-center shrink-0"
 >
 <Send className="w-4 h-4 text-ink dark:text-ink" />
 <span>{t("send")}</span>
 </NormalButton>
 </div>
 </form>

 <div className="flex flex-col gap-4 pt-2">
 {comments.map((comment) => (
 <div
 key={comment.id}
 className="p-4 bg-canvas/50 border border-line dark:border-line flex flex-col gap-2"
 >
 <div className="flex items-center justify-between">
 <span className="font-bold text-sm text-ink">
 {comment.author}
 </span>
 <span className="text-[11px] text-muted-ink font-medium">
 {comment.date}
 </span>
 </div>
 {editingId === comment.id ? (
 <div className="flex flex-col gap-2">
 <input
 value={editText}
 onChange={(event) => setEditText(event.target.value)}
 className="h-11 border border-line bg-surface px-3 text-sm dark:border-line dark:bg-canvas"
 />
 <div className="flex gap-2">
 <Button type="button" onClick={() => saveComment(comment.id)} className="h-9 bg-surface px-3 text-xs text-ink dark:bg-surface dark:text-ink">{t("saveComment")}</Button>
 <Button type="button" onClick={() => setEditingId(null)} className="h-9 border border-line px-3 text-xs dark:border-line">{t("cancel")}</Button>
 </div>
 </div>
 ) : (
 <p className="text-sm text-muted-ink dark:text-ink-secondary">{comment.text}</p>
 )}
 {isAuthenticated ? (
 <div className="flex flex-wrap gap-2">
 {String(user?.id) === String(comment.userId) ? (
 <Button type="button" onClick={() => { setEditingId(comment.id); setEditText(comment.text); }} className="inline-flex items-center gap-1 bg-transparent text-xs font-medium text-subtle">
 <Pencil className="size-3.5" />{t("editComment")}
 </Button>
 ) : null}
 {String(user?.id) === String(comment.userId) || user?.role === "ADMIN" || user?.role === "OWNER" ? (
 <Button type="button" onClick={() => deleteComment(comment.id)} className="inline-flex items-center gap-1 bg-transparent text-xs font-medium text-subtle">
 <Trash2 className="size-3.5" />{t("deleteComment")}
 </Button>
 ) : null}
 {String(user?.id) !== String(comment.userId) ? (
 <Button type="button" onClick={() => setReportTarget({ type: "COMMENT", id: comment.id })} className="inline-flex items-center gap-1 bg-transparent text-xs font-medium text-subtle">
 <Flag className="size-3.5" />{t("reportComment")}
 </Button>
 ) : null}
 </div>
 ) : null}
 </div>
 ))}
 </div>
 </div>,
 )}
 </div>

 <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6 sticky top-28">
 {createBorder(
 <div className="p-6 md:p-8 bg-canvas flex flex-col gap-6">
 <div className="flex flex-col gap-2">
 <span className="text-xs font-semibold text-muted-ink uppercase tracking-wider">
 {t("askingPrice")}
 </span>
 <div className="flex items-baseline gap-2">
 {step2?.showPrice && step2?.price ? (
 <>
 <span className="text-3xl md:text-4xl font-black text-ink dark:text-ink tracking-tight">
 {formatPrice(step2.price)}
 </span>
 <span className="text-sm font-bold text-subtle">
 {t("currency")}
 </span>
 </>
 ) : (
 <span className="text-xl md:text-2xl font-bold text-warning-fg dark:text-amber-400">
 {t("priceUponRequest")}
 </span>
 )}
 </div>
 </div>

 <div className="flex flex-col gap-3 pt-4 border-t border-line dark:border-line">
 <BaseLink
 href={chatHref}
 className="inline-flex w-full items-center justify-center gap-2 bg-violet-600 px-6 py-4 font-medium text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] transition-colors hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
 >
 <MessageCircle className="w-5 h-5" />
 <span>{t("contactPrivate")}</span>
 </BaseLink>
 {phoneHref ? (
 <BaseLink
 href={phoneHref}
 className="inline-flex w-full items-center justify-center gap-2 bg-violet-600 px-6 py-4 font-medium text-white transition-colors hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
 >
 <Phone className="w-5 h-5" />
 <span>{t("callAdvertiser")}</span>
 </BaseLink>
 ) : null}
 {whatsAppHref ? (
 <BaseLink
 href={whatsAppHref}
 className="inline-flex w-full items-center justify-center gap-2 bg-green-600 px-6 py-4 font-medium text-ink transition-colors hover:bg-green-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
 >
 <MessageCircle className="w-5 h-5" />
 <span>{t("chatWhatsApp")}</span>
 </BaseLink>
 ) : null}
 {isAuthenticated && sellerId && String(user?.id) !== String(sellerId) ? (
 <Button type="button" onClick={() => setReportTarget({ type: "AD", id: currentAd.id })} className="inline-flex h-12 items-center justify-center gap-2 border border-line text-sm font-medium dark:border-line">
 <Flag className="size-4" />
 {t("reportAd")}
 </Button>
 ) : null}
 </div>
 </div>,
 )}

 {createBorder(
 <div className="p-6 bg-canvas flex flex-col gap-5">
 <div className="flex items-center gap-4">
 <div className="relative w-14 h-14 overflow-hidden bg-gradient-to-tr from-amber-500 to-amber-300 p-0.5 shadow-md">
 <div className="w-full h-full bg-surface flex items-center justify-center text-ink font-extrabold text-xl uppercase">
 {currentAd.username ? currentAd.username.charAt(0) : "U"}
 </div>
 </div>

 <div className="flex flex-col gap-1">
 <div className="flex items-center gap-1.5">
 {currentAd.username ? (
 <BaseLink href={`/profile/${encodeURIComponent(currentAd.username)}`} className="font-bold text-base text-ink">
 {currentAd.username}
 </BaseLink>
 ) : (
 <h4 className="font-bold text-base text-ink">{t("verifiedUser")}</h4>
 )}
 <UserCheck className="w-4 h-4 text-violet-400" />
 </div>
 {isAuthenticated && sellerId && String(user?.id) !== String(sellerId) ? (
 <button type="button" onClick={() => setReportTarget({ type: "USER", id: sellerId })} className="inline-flex items-center gap-1 text-xs font-medium text-subtle">
 <Flag className="size-3.5" />
 {t("reportAccount")}
 </button>
 ) : null}
 <span className="text-xs text-subtle dark:text-muted-ink font-medium">
 {t("trustedMember")}
 </span>
 </div>
 </div>

 <div className="p-4 bg-canvas/60 border border-line dark:border-line flex items-center justify-between text-xs font-semibold text-muted-ink dark:text-muted-ink">
 <span>{t("sellerRating")}</span>
 <div className="flex items-center gap-1 text-ink font-bold">
 <span>{formatRating(adRating)}</span>
 <span>★</span>
 </div>
 </div>
 </div>,
 )}

 {createBorder(
 <div className="flex items-start gap-3.5 bg-violet-500/10 p-5">
 <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-accent-fg" />
 <div className="flex flex-col gap-1">
 <h5 className="text-xs font-bold text-accent-fg">
 {t("safetyTip")}
 </h5>
 <p className="text-[11px] leading-relaxed text-ink-secondary">
 {t("safetyTipDescription")}
 </p>
 </div>
 </div>,
 )}
 </div>
 </div>
 </main>
 {reportTarget ? (
 <ReportDialog
 targetType={reportTarget.type}
 targetId={reportTarget.id}
 open
 onClose={() => setReportTarget(null)}
 />
 ) : null}
 </div>
 );
};

export default Ad;
