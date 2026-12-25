"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
 BadgeCheck,
 MapPin,
 Phone,
 Plus,
 RefreshCw,
 ShoppingBag,
 Sparkles,
 Star,
 Store as StoreIcon,
 Tag,
 UserRound,
 Flag,
 Briefcase,
} from "lucide-react";
import Header from "../../components/main/Header";
import BaseLink from "../../components/ui/BaseLink";
import Button from "../../components/ui/Button";
import { useUserStore } from "@/store/user.store";
import { useStoreStore, type ActiveStore } from "@/store/store.store";
import { useHydrated } from "@/lib/use-hydrated";
import { useCatalogLabel } from "@/lib/use-catalog-label";
import { apiRequest, assetUrl } from "@/lib/api";
import type { ApiAd } from "@/lib/ads";
import { cssUrl, isSafeImageSrc } from "@/lib/safe-href";
import { features } from "@/app/[locale]/features";
import { formatMoney, formatPrice } from "@/lib/format-price";
import ReportDialog from "../../components/ui/ReportDialog";

const meaningful = (value?: string | null) => {
 const text = value?.trim() ?? "";
 if (!text || text === "unknown") return "";
 return text;
};

const Media = ({
 src,
 alt,
}: {
 src: string;
 alt: string;
}) => {
 if (src.startsWith("data:image/")) {
 return (
 <div
 role="img"
 aria-label={alt}
 className="absolute inset-0 bg-cover bg-center transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none"
 style={{ backgroundImage: cssUrl(src) }}
 />
 );
 }

 return (
 <Image
 src={src}
 alt={alt}
 fill
 className="object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none"
 unoptimized
 />
 );
};

const StatePanel = ({
 title,
 description,
 icon,
 action,
}: {
 title: string;
 description: string;
 icon: React.ReactNode;
 action?: React.ReactNode;
}) => (
 <div className="flex flex-col items-center justify-center gap-5 border border-line bg-surface px-6 py-14 text-center shadow-sm sm:py-16 dark:border-line dark:bg-surface">
 <div className="bg-surface p-4 text-muted-ink">
 {icon}
 </div>
 <div className="max-w-md space-y-2">
 <h3 className="text-xl font-semibold tracking-tight text-ink">
 {title}
 </h3>
 <p className="text-sm leading-7 text-subtle dark:text-muted-ink">{description}</p>
 </div>
 {action}
 </div>
);

const SkeletonGrid = ({ label }: { label: string }) => (
 <div
 aria-busy="true"
 aria-label={label}
 className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3"
 >
 {[0, 1, 2].map((item) => (
 <div
 key={item}
 className="border border-line-accent bg-surface p-5"
 >
 <div className="mb-4 aspect-video animate-pulse bg-raised motion-reduce:animate-none dark:bg-raised" />
 <div className="mb-3 h-3 w-24 animate-pulse bg-raised motion-reduce:animate-none dark:bg-raised" />
 <div className="h-5 w-2/3 animate-pulse bg-raised motion-reduce:animate-none dark:bg-raised" />
 </div>
 ))}
 </div>
);

const actionClass =
 "inline-flex items-center justify-center gap-2 bg-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] transition-colors duration-150 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400";

const ProfilePage = () => {
 const t = useTranslations("ProfilePage");
 const catalogLabel = useCatalogLabel();
 const hydrated = useHydrated();
 const user = useUserStore((state) => state.user);
 const isAuthenticated = useUserStore((state) => state.isAuthenticated);
 const sessionReady = useUserStore((state) => state.sessionReady);
 const role = useUserStore((state) => state.user?.role);
 const premium = useUserStore((state) => state.premium);
 const [planBadge, setPlanBadge] = useState<"premium" | "business" | null>(null);
 const stores = useStoreStore((state) => state.stores);
 const [adsAttempt, setAdsAttempt] = useState(0);
 const [adsLoad, setAdsLoad] = useState<{ key: number; status: "ready" | "error"; ads: ApiAd[] } | null>(null);
 const params = useParams<{ username: string }>();
 const routeName = decodeURIComponent(String(params.username ?? ""));
 const [publicLoad, setPublicLoad] = useState<{
 key: string;
 status: "ready" | "error";
 user: { id: number; username: string; firstName: string; lastName: string; bio: string; avatarUrl: string | null; city: string | null; badge?: "premium" | "business" | null } | null;
 } | null>(null);
 const [reporting, setReporting] = useState(false);
 const [freelanceResult, setFreelanceResult] = useState<{ key: string; services: Array<{ id: number; title: string; price: string }> } | null>(null);

 const account = user?.settings.account;
 const username = meaningful(account?.username);
 const viewingSelf = !routeName || routeName.toLowerCase() === username.toLowerCase();

 useEffect(() => {
 if (!sessionReady || !isAuthenticated || !viewingSelf) return;
 void apiRequest<{ entitlements: { badge: "premium" | "business" | null } }>("/api/entitlements")
 .then((result) => setPlanBadge(result.entitlements.badge))
 .catch(() => setPlanBadge(premium ? "premium" : null));
 }, [sessionReady, isAuthenticated, viewingSelf, premium]);

 useEffect(() => {
 if (!sessionReady || !isAuthenticated) return;
 let cancelled = false;
 void apiRequest<{ ads: ApiAd[] }>("/api/get-ads")
 .then((result) => {
 if (cancelled) return;
 setAdsLoad({ key: adsAttempt, status: "ready", ads: Array.isArray(result.ads) ? result.ads : [] });
 })
 .catch(() => {
 if (cancelled) return;
 setAdsLoad({ key: adsAttempt, status: "error", ads: [] });
 });
 return () => {
 cancelled = true;
 };
 }, [sessionReady, isAuthenticated, adsAttempt]);

 useEffect(() => {
 if (!sessionReady || !isAuthenticated || viewingSelf || !routeName) return;
 let cancelled = false;
 void apiRequest<{ user: { id: number; username: string; firstName: string; lastName: string; bio: string; avatarUrl: string | null; city: string | null; badge?: "premium" | "business" | null } }>(`/api/users/${encodeURIComponent(routeName)}`)
 .then((result) => {
 if (cancelled) return;
 setPublicLoad({ key: routeName, status: "ready", user: result.user });
 setPlanBadge(result.user.badge ?? null);
 })
 .catch(() => {
 if (cancelled) return;
 setPublicLoad({ key: routeName, status: "error", user: null });
 });
 return () => {
 cancelled = true;
 };
 }, [sessionReady, isAuthenticated, viewingSelf, routeName]);

 useEffect(() => {
 const profileName = viewingSelf ? username : routeName;
 if (!sessionReady || !isAuthenticated || !profileName) return;
 let cancelled = false;
 void apiRequest<{ profile: { services: Array<{ id: number; title: string; price: string }> } }>(
 `/api/freelance/profiles/${encodeURIComponent(profileName)}`,
 )
 .then((result) => {
 if (cancelled) return;
 setFreelanceResult({
 key: profileName,
 services: Array.isArray(result.profile.services) ? result.profile.services : [],
 });
 })
 .catch(() => {
 if (cancelled) return;
 setFreelanceResult({ key: profileName, services: [] });
 });
 return () => {
 cancelled = true;
 };
 }, [sessionReady, isAuthenticated, viewingSelf, username, routeName]);

 const displayName = [meaningful(account?.firstName), meaningful(account?.lastName)]
 .filter(Boolean)
 .join(" ");
 const bio = meaningful(account?.bio);
 const location = [meaningful(account?.city), meaningful(account?.region)].filter(Boolean).join(", ");
 const phone = meaningful(account?.mobileNumber);
 const email = meaningful(account?.email);
 const avatar = account?.avatarUrl ? assetUrl(account.avatarUrl) : "";
 const avatarSafe = isSafeImageSrc(avatar) ? avatar : "";
 const initials = (displayName || username || "S").slice(0, 1).toUpperCase();
 const roleLabel =
 role === "OWNER" ? t("roleOwner") : role === "ADMIN" ? t("roleAdmin") : t("roleUser");

 const myStores = useMemo(() => {
 if (!Array.isArray(stores) || !username) return [];
 return stores.filter(
 (store) => meaningful(store.username).toLowerCase() === username.toLowerCase(),
 );
 }, [stores, username]);
 const storesInvalid = hydrated && stores != null && !Array.isArray(stores);

 const ads = adsLoad?.key === adsAttempt ? adsLoad.ads : [];
 const adsStatus = adsLoad?.key === adsAttempt ? adsLoad.status : "loading";
 const publicProfile = publicLoad?.key === routeName ? publicLoad.user : null;
 const publicStatus = viewingSelf ? "idle" : publicLoad?.key === routeName ? publicLoad.status : "loading";
 const ready = sessionReady && hydrated;

 return (
 <>
 <Header />
 <main className="min-h-dvh px-4 pt-32 pb-16 text-ink sm:px-6 lg:px-8">
 <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
 {!ready ? (
 <section
 aria-busy="true"
 aria-label={t("loading")}
 className="overflow-hidden border border-line bg-surface shadow-sm dark:border-line dark:bg-surface"
 >
 <div className="h-40 animate-pulse bg-raised motion-reduce:animate-none sm:h-52 dark:bg-raised" />
 <div className="space-y-4 px-6 pb-8 sm:px-8">
 <div className="-mt-12 size-24 animate-pulse border-4 border-line bg-raised motion-reduce:animate-none" />
 <div className="h-8 w-56 animate-pulse bg-raised motion-reduce:animate-none dark:bg-raised" />
 <div className="h-4 w-40 animate-pulse bg-raised motion-reduce:animate-none dark:bg-raised" />
 </div>
 </section>
 ) : !isAuthenticated ? (
 <section className="border border-line-accent bg-surface px-6 py-16 text-center shadow-sm sm:py-20">
 <div className="mx-auto mb-6 flex size-16 items-center justify-center bg-surface text-subtle dark:bg-raised dark:text-ink-secondary">
 <UserRound className="size-7" />
 </div>
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("guestTitle")}</h1>
 <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-subtle sm:text-base dark:text-muted-ink">
 {t("guestDescription")}
 </p>
 <BaseLink href="/log-in" className={`${actionClass} mt-8`}>
 {t("signIn")}
 </BaseLink>
 </section>
 ) : !viewingSelf ? (
 <section className="border border-line-accent bg-surface p-6 shadow-sm">
 {publicStatus === "loading" || publicStatus === "idle" ? <p>{t("loading")}</p> : null}
 {publicStatus === "error" ? <p>{t("profileError")}</p> : null}
 {publicProfile ? (
 <div className="flex flex-col gap-4">
 <h1 className="text-2xl font-bold">{[publicProfile.firstName, publicProfile.lastName].filter(Boolean).join(" ") || publicProfile.username}</h1>
 <p className="text-sm text-subtle">@{publicProfile.username}</p>
 {publicProfile.bio ? <p className="text-sm leading-7">{publicProfile.bio}</p> : null}
 {publicProfile.city ? <p className="text-sm text-subtle">{publicProfile.city}</p> : null}
 {String(user?.id) !== String(publicProfile.id) ? (
 <Button type="button" onClick={() => setReporting(true)} className="inline-flex h-11 w-fit items-center gap-2 border border-line-accent px-4 text-sm dark:border-line">
 <Flag className="size-4" />
 {t("reportAccount")}
 </Button>
 ) : null}
 </div>
 ) : null}
 {reporting && publicProfile ? (
 <ReportDialog targetType="USER" targetId={publicProfile.id} open onClose={() => setReporting(false)} />
 ) : null}
 </section>
 ) : (
 <section className="overflow-hidden border border-line bg-surface shadow-sm dark:border-line dark:bg-surface">
 <div className="relative h-40 bg-surface sm:h-52 dark:bg-raised">
 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_end,rgba(124,58,237,0.28),transparent_46%)]" />
 </div>
 <div className="relative px-5 pb-8 sm:px-8">
 <div className="-mt-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
 <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
 <div className="relative size-28 shrink-0 overflow-hidden border-4 border-line bg-raised shadow-lg shadow-violet-950/30">
 {avatarSafe ? <Media src={avatarSafe} alt={t("avatarAlt")} /> : null}
 {!avatarSafe && (
 <span className="flex h-full items-center justify-center text-3xl font-semibold tracking-tight text-ink-secondary dark:text-ink">
 {initials}
 </span>
 )}
 </div>
 <div className="min-w-0 space-y-1 pb-1 text-start">
 <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">
 {displayName || username}
 </h1>
 {username && (
 <p className="text-sm font-medium text-subtle dark:text-muted-ink">
 @{username}
 </p>
 )}
 </div>
 </div>
 <BaseLink
 href="/settings/account"
 className="inline-flex items-center justify-center border border-line-accent px-5 py-3 text-sm font-medium transition-colors duration-200 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:border-line dark:hover:bg-raised"
 >
 {t("editProfile")}
 </BaseLink>
 </div>

 {bio && (
 <p className="mt-6 max-w-3xl text-start text-sm leading-7 text-ink-secondary sm:text-base dark:text-ink-secondary">
 {bio}
 </p>
 )}

 <div className="mt-6 flex flex-wrap gap-2">
 <span className="inline-flex items-center bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary dark:bg-raised dark:text-ink-secondary">
 {roleLabel}
 </span>
 {planBadge ? (
 <span className="inline-flex items-center gap-1.5 bg-surface px-2.5 py-1 text-xs font-medium text-ink dark:bg-surface dark:text-ink">
 <Sparkles className="size-3.5" />
 {planBadge === "business" ? t("business") : t("premium")}
 </span>
 ) : null}
 {(account?.verifiedEmail || account?.verifiedMobilePhone) && (
 <span className="inline-flex items-center gap-1.5 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-success-fg dark:bg-emerald-950/40 dark:text-success-fg">
 <BadgeCheck className="size-3.5" />
 {t("verified")}
 </span>
 )}
 {typeof account?.evaluation === "number" && (
 <span className="inline-flex items-center gap-1.5 bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary dark:bg-raised dark:text-ink-secondary">
 <Star className="size-3.5" />
 {t("evaluation", { value: account.evaluation })}
 </span>
 )}
 {location && (
 <span className="inline-flex items-center gap-1.5 bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary dark:bg-raised dark:text-ink-secondary">
 <MapPin className="size-3.5 shrink-0" />
 {location}
 </span>
 )}
 {phone && (
 <span className="inline-flex items-center gap-1.5 bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary dark:bg-raised dark:text-ink-secondary">
 <Phone className="size-3.5 shrink-0" />
 <span dir="ltr">{phone}</span>
 </span>
 )}
 {email && (
 <span className="inline-flex max-w-full items-center bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary dark:bg-raised dark:text-ink-secondary">
 <span dir="ltr" className="truncate">
 {email}
 </span>
 </span>
 )}
 </div>
 </div>
 </section>
 )}

 {ready && isAuthenticated && viewingSelf && (
 <>
 <section className="space-y-4">
 <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-line">
 <div className="space-y-1 text-start">
 <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
 <ShoppingBag className="size-5" />
 {t("adsTitle")}
 </h2>
 <p className="text-sm leading-7 text-subtle dark:text-muted-ink">{t("adsSubtitle")}</p>
 </div>
 <BaseLink
 href="/my-ads"
 className="text-sm font-medium text-ink-secondary underline-offset-4 hover:underline dark:text-ink-secondary"
 >
 {t("manageAds")}
 </BaseLink>
 </div>

 {adsStatus === "loading" ? (
 <SkeletonGrid label={t("loading")} />
 ) : adsStatus === "error" ? (
 <StatePanel
 title={t("adsErrorTitle")}
 description={t("errorDescription")}
 icon={<ShoppingBag className="size-8" />}
 action={
 <Button type="button" onClick={() => setAdsAttempt((value) => value + 1)} className={actionClass}>
 <RefreshCw className="size-4" />
 {t("retry")}
 </Button>
 }
 />
 ) : ads.length === 0 ? (
 <StatePanel
 title={t("adsEmptyTitle")}
 description={t("adsEmptyDescription")}
 icon={<ShoppingBag className="size-8" />}
 action={
 <BaseLink href="/create-ad" className={actionClass}>
 <Plus className="size-4" />
 {t("createAd")}
 </BaseLink>
 }
 />
 ) : (
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
 {ads.map((ad) => {
 const adName = meaningful(ad.adName) || t("untitledAd");
 const image = assetUrl(ad.images?.[ad.mainImageIndex] ?? ad.images?.[0]);
 const safeImage = isSafeImageSrc(image) ? image : "/placeholder.png";
 const place = [meaningful(ad.selectedCity), meaningful(ad.selectedCountry)]
 .filter(Boolean)
 .join(", ");
 const price =
 ad.showPrice && meaningful(ad.price) ? `${formatPrice(ad.price)} ${t("currency")}` : t("priceOnRequest");
 return (
 <BaseLink
 key={ad.id}
 href={`/search/ad/${ad.id}`}
 className="group flex flex-col border border-line bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-accent hover:shadow-lg motion-reduce:transform-none dark:border-line dark:bg-surface dark:hover:border-line"
 >
 <div className="relative mb-4 aspect-video overflow-hidden bg-surface">
 <Media src={safeImage} alt={adName} />
 {ad.featuredActive ? (
 <span className="absolute start-3 top-3 inline-flex items-center gap-1 bg-violet-600 px-2.5 py-1 text-xs font-medium text-white">
 <Sparkles className="size-3.5" />
 {t("featured")}
 </span>
 ) : null}
 <span className="absolute end-3 top-3 inline-flex items-center gap-1 bg-canvas/80 px-2.5 py-1 text-xs font-medium text-ink backdrop-blur-md">
 <ShoppingBag className="size-3.5" />
 {t("adBadge")}
 </span>
 </div>
 <span className="flex items-center gap-1.5 text-start text-xs font-medium uppercase tracking-wider text-subtle dark:text-muted-ink">
 <Tag className="size-3.5 shrink-0" />
 <span className="truncate">
 {ad.category ? catalogLabel(ad.category) : t("general")}
 </span>
 </span>
 <h3 className="mt-2 truncate text-start text-lg font-bold">{adName}</h3>
 <p className="mt-1 line-clamp-2 text-start text-sm leading-6 text-subtle dark:text-muted-ink">
 {meaningful(ad.description) || t("noDescription")}
 </p>
 <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4 dark:border-line">
 <span className="text-lg font-bold tabular-nums">{price}</span>
 {place && (
 <span className="flex min-w-0 items-center gap-1 text-xs text-subtle dark:text-muted-ink">
 <MapPin className="size-3.5 shrink-0" />
 <span className="truncate">{place}</span>
 </span>
 )}
 </div>
 <span className="mt-4 inline-flex h-10 items-center justify-center bg-surface text-xs font-medium text-ink dark:bg-surface dark:text-ink">
 {t("viewAd")}
 </span>
 </BaseLink>
 );
 })}
 </div>
 )}
 </section>

 {features.stores ? (
 <section className="space-y-4">
 <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-line">
 <div className="space-y-1 text-start">
 <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
 <StoreIcon className="size-5" />
 {t("storesTitle")}
 </h2>
 <p className="text-sm leading-7 text-subtle dark:text-muted-ink">{t("storesSubtitle")}</p>
 </div>
 <BaseLink
 href="/my-stores"
 className="text-sm font-medium text-ink-secondary underline-offset-4 hover:underline dark:text-ink-secondary"
 >
 {t("manageStores")}
 </BaseLink>
 </div>

 {storesInvalid ? (
 <StatePanel
 title={t("storesErrorTitle")}
 description={t("errorDescription")}
 icon={<StoreIcon className="size-8" />}
 />
 ) : myStores.length === 0 ? (
 <StatePanel
 title={t("storesEmptyTitle")}
 description={t("storesEmptyDescription")}
 icon={<StoreIcon className="size-8" />}
 action={
 <BaseLink href="/create-store" className={actionClass}>
 <Plus className="size-4" />
 {t("createStore")}
 </BaseLink>
 }
 />
 ) : (
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
 {myStores.map((store: ActiveStore) => {
 const storeName =
 meaningful(store.step1?.storeName) ||
 t("untitledStore");
 const image = store.step2?.image ? assetUrl(store.step2.image) : "";
 const safeImage = isSafeImageSrc(image) ? image : "/placeholder.png";
 const categories =
 store.step2?.categories?.map(catalogLabel).filter(Boolean).join(", ") ||
 t("general");
 const place = [
 meaningful(store.step1?.selectedCity),
 meaningful(store.step1?.selectedCountry),
 ]
 .filter(Boolean)
 .join(", ");
 return (
 <BaseLink
 key={store.id}
 href={`/search/store/${encodeURIComponent(String(store.id))}`}
 className="group flex flex-col border border-line bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-accent hover:shadow-lg motion-reduce:transform-none dark:border-line dark:bg-surface dark:hover:border-line"
 >
 <div className="relative mb-4 aspect-video overflow-hidden bg-surface">
 <Media src={safeImage} alt={storeName} />
 <span className="absolute end-3 top-3 inline-flex items-center gap-1 bg-canvas px-2.5 py-1 text-xs font-medium text-ink dark:bg-surface dark:text-ink">
 <StoreIcon className="size-3.5" />
 {t("storeBadge")}
 </span>
 </div>
 <span className="flex items-center gap-1.5 text-start text-xs font-medium uppercase tracking-wider text-subtle dark:text-muted-ink">
 <Tag className="size-3.5 shrink-0" />
 <span className="truncate">{categories}</span>
 </span>
 <h3 className="mt-2 truncate text-start text-lg font-bold">{storeName}</h3>
 <p className="mt-1 line-clamp-2 text-start text-sm leading-6 text-subtle dark:text-muted-ink">
 {meaningful(store.step1?.description) || t("noDescription")}
 </p>
 {place && (
 <p className="mt-4 flex items-center gap-1.5 border-t border-line pt-4 text-xs text-subtle dark:border-line dark:text-muted-ink">
 <MapPin className="size-3.5 shrink-0" />
 <span className="truncate">{place}</span>
 </p>
 )}
 <span className="mt-4 inline-flex h-10 items-center justify-center bg-surface text-xs font-medium text-ink dark:bg-surface dark:text-ink">
 {t("viewStore")}
 </span>
 </BaseLink>
 );
 })}
 </div>
 )}
 </section>
 ) : null}
 </>
 )}

 {ready && isAuthenticated && freelanceResult?.key === (viewingSelf ? username : routeName) && freelanceResult.services.length > 0 ? (
 <section className="space-y-4">
 <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-line">
 <div className="space-y-1 text-start">
 <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
 <Briefcase className="size-5" />
 {t("freelanceServicesTitle")}
 </h2>
 <p className="text-sm leading-7 text-subtle dark:text-muted-ink">{t("freelanceServicesSubtitle")}</p>
 </div>
 <BaseLink
 href={`/freelance/freelancers/${encodeURIComponent(viewingSelf ? username : routeName)}`}
 className="text-sm font-medium text-ink-secondary underline-offset-4 hover:underline dark:text-ink-secondary"
 >
 {t("viewFreelanceProfile")}
 </BaseLink>
 </div>
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
 {freelanceResult.services.map((service) => (
 <BaseLink
 key={service.id}
 href={`/freelance/services/${service.id}`}
 className="flex flex-col border border-line bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-accent hover:shadow-lg motion-reduce:transform-none dark:border-line dark:bg-surface"
 >
 <h3 className="truncate text-lg font-bold">{service.title}</h3>
 <p className="mt-3 text-lg font-bold tabular-nums">{formatMoney(service.price)}</p>
 </BaseLink>
 ))}
 </div>
 </section>
 ) : null}
 </div>
 </main>
 </>
 );
};

export default ProfilePage;
