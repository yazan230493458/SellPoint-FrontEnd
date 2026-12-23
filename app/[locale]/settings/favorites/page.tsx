"use client";

import React, { useEffect, useState } from "react";
import SettingsPage from "../page";
import Alert from "../../components/ui/Alert";
import Button from "@/app/[locale]/components/ui/Button";
import { useTranslations } from "next-intl";
import { useFavoritesStore, type FavoriteItem } from "@/store/favorites.store";
import { apiRequest } from "@/lib/api";
import { displayStoredPrice } from "@/lib/format-price";
import { isSafeInternalHref } from "@/lib/safe-href";
import { useUserStore } from "@/store/user.store";
import { useHydrated, useSessionGate } from "@/lib/use-hydrated";
import { useAdStore } from "@/store/ad.store";
import { useStoreStore } from "@/store/store.store";
import Image from "next/image";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import {
 Heart,
 Trash2,
 ExternalLink,
 MapPin,
 Sparkles,
 ShoppingBag,
 LayoutGrid,
 List,
} from "lucide-react";
import handleShowAlert from "../../Functions/handleShowAlert";
import { redirect } from "next/navigation";
import { features } from "@/app/[locale]/features";

type FilterType = "all" | "ads" | "stores";

const FavoritesPage = () => {
 const t = useTranslations("FavoritesPage");

 const favorites = useFavoritesStore((state) => state.favorites);
 const removeFavorite = useFavoritesStore((state) => state.removeFavorite);
 const clearFavorites = useFavoritesStore((state) => state.clearFavorites);
 const setFavorites = useFavoritesStore((state) => state.setFavorites);
 const isAuthenticated = useUserStore((state) => state.isAuthenticated);
 const sessionReady = useUserStore((state) => state.sessionReady);

 const ads = useAdStore((state) => state.ads);
 const stores = useStoreStore((state) => state.stores);

 const [isGrid, setIsGrid] = useState(true);
 const [filterType, setFilterType] = useState<FilterType>("all");
 const mounted = useHydrated();
 const { pending, isAuthenticated: sessionAuthenticated } = useSessionGate();

 useEffect(() => {
 if (!sessionReady || !isAuthenticated) return;
 void apiRequest<{ favorites: Array<FavoriteItem & { adId: number }> }>("/api/favorites")
 .then((result) => {
 setFavorites(result.favorites.map((item) => ({
 id: item.adId,
 title: item.title,
 category: item.category,
 price: item.price,
 location: item.location,
 imageUrl: item.imageUrl,
 href: item.href,
 })));
 })
 .catch(() => undefined);
 }, [isAuthenticated, sessionReady, setFavorites]);

 if (pending) {
 return (
 <div className="flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
 <div className="h-10 w-40 animate-pulse border border-line-accent bg-surface motion-reduce:animate-none" />
 </div>
 );
 }
 if (mounted && sessionReady && !sessionAuthenticated) {
 redirect("/log-in");
 }

 const filteredFavorites = favorites.filter((item) => {
 if (!features.stores && item.category === "Store") return false;
 if (filterType === "ads") return item.category !== "Store";
 if (filterType === "stores") return item.category === "Store";
 return true;
 });

 const handleRemoveFavorite = (id: string | number) => {
 removeFavorite(id);
 void apiRequest(`/api/favorites/${id}`, { method: "DELETE" }).catch(() => undefined);
 handleShowAlert(t("removedTitle"), t("removedDescription"));
 };

 const handleClearAll = () => {
 if (favorites.length === 0) {
 handleShowAlert(t("noChange"), t("desForNoChange"));
 return;
 }
 favorites.forEach((item) => {
 void apiRequest(`/api/favorites/${item.id}`, { method: "DELETE" }).catch(() => undefined);
 });
 clearFavorites();
 handleShowAlert(t("clearedTitle"), t("clearedDescription"));
 };

 const layoutControls = [
 {
 id: "grid",
 active: isGrid,
 onClick: () => setIsGrid(true),
 icon: LayoutGrid,
 label: t("gridView"),
 },
 {
 id: "list",
 active: !isGrid,
 onClick: () => setIsGrid(false),
 icon: List,
 label: t("listView"),
 },
 ];

 const filterOptions: {
 id: FilterType;
 label: string;
 }[] = [
 { id: "all", label: t("all") },
 { id: "ads", label: t("ads") },
 ...(features.stores ? [{ id: "stores" as const, label: t("stores") }] : []),
 ];

 const getDestination = (item: (typeof favorites)[number]) => {
 if (item.category === "Store") {
 const matchedStore = stores?.find(
 (store) =>
 store.username === item.title ||
 store.step1?.storeName === item.title,
 );

 const identifier =
 matchedStore?.username ?? matchedStore?.step1?.storeName;

 if (identifier) {
 return `/search/store/${encodeURIComponent(identifier)}`;
 }

 return isSafeInternalHref(item.href) ? item.href : "/settings/favorites";
 }

 const matchedAd = ads.find((ad) => String(ad.id) === String(item.id));

 if (matchedAd?.username) {
 return `/search/ad/${encodeURIComponent(matchedAd.username)}`;
 }

 return isSafeInternalHref(item.href) ? item.href : "/settings/favorites";
 };

 if (!mounted) {
 return (
 <div className="flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
 <div className="h-10 w-40 animate-pulse border border-line-accent bg-surface motion-reduce:animate-none" />
 </div>
 );
 }

 return (
 <SettingsPage className="flex flex-col gap-5">
 <Alert />

 <div className="flex flex-col sm:flex-row sm:min-h-20 items-start sm:items-center justify-between gap-4 border-b border-line pb-4 sm:pb-0">
 <div className="flex flex-col">
 <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
 <span>{t("title")}</span>
 <span className="text-xs px-2.5 py-0.5 bg-surface text-ink font-semibold border border-line-accent">
 {favorites.length}
 </span>
 </h1>

 <p className="text-subtle dark:text-muted-ink">{t("subtitle")}</p>
 </div>

 {favorites.length > 0 && (
 <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-3">
 <div className="flex items-center gap-1 bg-surface p-1 border border-line-accent">
 {layoutControls.map((control) => {
 const Icon = control.icon;

 return (
 <Button
 key={control.id}
 type="button"
 aria-label={control.label}
 title={control.label}
 onClick={control.onClick}
 className={`p-2 transition-colors ${
 control.active
 ? "bg-violet-600 text-white"
 : "text-muted-ink hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 <Icon className="w-4 h-4" />
 </Button>
 );
 })}
 </div>

 <Button
 type="button"
 onClick={handleClearAll}
 className="px-4 py-2.5 bg-surface text-ink hover:bg-violet-500/15 transition-colors"
 >
 <Trash2 className="w-4 h-4 text-red-500" />
 <span className="text-red-500">{t("clearAll")}</span>
 </Button>
 </div>
 )}
 </div>

 <div className="flex flex-col space-y-6">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
 <h2 className="uppercase tracking-[3px] text-subtle dark:text-muted-ink text-sm font-semibold">
 {t("sectionTitle")}
 </h2>

 {favorites.length > 0 && (
 <div className="flex items-center gap-2 bg-surface p-1 border border-line-accent">
 {filterOptions.map((option) => (
 <Button
 key={option.id}
 type="button"
 onClick={() => setFilterType(option.id)}
 className={`px-4 py-1.5 text-xs font-semibold transition-all ${
 filterType === option.id
 ? "bg-violet-600 text-white"
 : "text-muted-ink hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 {option.label}
 </Button>
 ))}
 </div>
 )}
 </div>

 {filteredFavorites.length === 0 ? (
 <div className="w-full flex flex-col items-center justify-center p-12 border border-line-accent bg-surface text-center gap-4 shadow-lg shadow-black/5 dark:shadow-black/10">
 <div className="p-4 bg-surface text-muted-ink">
 <Heart className="w-8 h-8" />
 </div>

 <div className="flex flex-col gap-1">
 <h3 className="text-lg font-bold text-ink">
 {t("emptyTitle")}
 </h3>

 <p className="text-sm text-subtle dark:text-muted-ink">
 {t("emptyDescription")}
 </p>
 </div>

 <BaseLink
 href="/search"
 className="mt-2 inline-flex items-center justify-center gap-2 bg-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] transition-colors hover:bg-violet-500"
 >
 <ShoppingBag className="w-4 h-4" />
 <span>{t("browseAds")}</span>
 </BaseLink>
 </div>
 ) : (
 <div
 className={
 isGrid
 ? "grid grid-cols-1 md:grid-cols-2 gap-5"
 : "flex flex-col gap-4"
 }
 >
 {filteredFavorites.map((item) => {
 const isStore = item.category === "Store";
 const destinationHref = getDestination(item);

 return (
 <div
 key={`${item.category}-${item.id}`}
 className={`group relative flex ${
 isGrid ? "flex-col sm:flex-row" : "flex-row"
 } items-center gap-4 p-5 bg-surface border border-line-accent shadow-lg shadow-black/5 dark:shadow-black/10 hover:bg-violet-500/10 transition-all duration-200 ease-in-out`}
 >
 <div
 className={`relative ${
 isGrid ? "w-full sm:w-32 h-32" : "w-28 h-28"
 } overflow-hidden bg-surface shrink-0`}
 >
 <Image
 src={item.imageUrl}
 alt={item.title}
 fill
 sizes="(max-width: 640px) 100vw, 128px"
 className="object-cover transition-transform duration-200 ease-in-out group-hover:scale-105"
 />

 <div className="absolute top-2 left-2 px-2 py-0.5 bg-surface/80 backdrop-blur-md text-ink text-[10px] font-semibold flex items-center gap-1">
 <Sparkles className="w-3 h-3 text-amber-400" />
 <span>{isStore ? t("stores") : t("ads")}</span>
 </div>
 </div>

 <div className="flex flex-col flex-1 min-w-0 w-full gap-2">
 <div className="flex items-start justify-between gap-2">
 <h3 className="font-bold text-base text-ink truncate">
 {item.title}
 </h3>

 <Button
 type="button"
 aria-label={t("removeFavorite")}
 onClick={() => handleRemoveFavorite(item.id)}
 className="p-2 hover:bg-violet-500/15 text-muted-ink hover:text-red-500 transition-colors shrink-0"
 >
 <Trash2 className="w-4 h-4" />
 </Button>
 </div>

 <div className="flex items-center gap-2 text-xs text-subtle dark:text-muted-ink">
 <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
 <span className="truncate">{item.location}</span>
 </div>

 <div className="flex items-center justify-between pt-2 mt-auto border-t border-line gap-3">
 <span className="text-base font-extrabold text-ink truncate">
 {displayStoredPrice(item.price)}
 </span>

 <BaseLink
 href={destinationHref}
 className="inline-flex shrink-0 items-center gap-1 bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-violet-500"
 >
 <span>{isStore ? t("visitStore") : t("viewAd")}</span>
 <ExternalLink className="w-3.5 h-3.5" />
 </BaseLink>
 </div>
 </div>
 </div>
 );
 })}
 </div>
 )}
 </div>
 </SettingsPage>
 );
};

export default FavoritesPage;
