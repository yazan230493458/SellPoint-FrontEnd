"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCatalogLabel } from "@/lib/use-catalog-label";
import { useStoreStore } from "@/store/store.store";
import { apiRequest } from "@/lib/api";
import { apiStoreToActive, storePageHref, type ApiStore } from "@/lib/stores";
import { useUserStore } from "@/store/user.store";
import { useAlertStore } from "@/store/alert.store";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import Header from "../components/main/Header";
import SubStudy from "../components/ui/SubStudy";
import Alert from "../components/ui/Alert";
import {
 Store as StoreIcon,
 Plus,
 ExternalLink,
 Edit,
 Trash2,
 Tag,
 MapPin,
 Mail,
 Phone,
} from "lucide-react";
import Button from "../components/ui/Button";
import { features } from "@/app/[locale]/features";
import StoreProductsPanel from "../components/main/StoreProductsPanel";
import { redirect } from "next/navigation";

if (!features.stores) {
 redirect("/");
}

const MyStore = () => {
 const t = useTranslations("MyStore");
 const catalogLabel = useCatalogLabel();
 const currentStore = useStoreStore((state) => state.currentStore);
 const addStore = useStoreStore((state) => state.addStore);
 const deleteCurrentStore = useStoreStore((state) => state.deleteCurrentStore);
 const isAuthenticated = useUserStore((state) => state.isAuthenticated);
 const sessionReady = useUserStore((state) => state.sessionReady);
 const { setTitle, setDescription, onOpen } = useAlertStore();
 const [loadedForSession, setLoadedForSession] = useState(false);
 const storesLoaded = sessionReady && (!isAuthenticated || loadedForSession);

 useEffect(() => {
 if (!sessionReady || !isAuthenticated) return;
 let cancelled = false;
 void apiRequest<{ stores: ApiStore[] }>("/api/stores/mine")
 .then((result) => {
 if (cancelled) return;
 const store = result.stores[0];
 if (store) addStore(apiStoreToActive(store));
 else deleteCurrentStore();
 })
 .catch(() => undefined)
 .finally(() => {
 if (!cancelled) setLoadedForSession(true);
 });
 return () => {
 cancelled = true;
 };
 }, [addStore, deleteCurrentStore, isAuthenticated, sessionReady]);

 const showAlert = (title: string, description: string) => {
 if (setTitle) setTitle(title);
 if (setDescription) setDescription(description);
 if (onOpen) onOpen();
 };

 const handleDeleteStore = (name: string) => {
 if (!currentStore) return;
 void apiRequest(`/api/stores/${currentStore.id}`, { method: "DELETE" })
 .then(() => {
 deleteCurrentStore();
 showAlert(t("deletedTitle"), t("deletedDescription", { name }));
 })
 .catch(() => undefined);
 };

 return (
 <>
 <Alert />
 <Header />
 <main className="sp-page-gutter min-h-dvh flex flex-col items-center space-y-6 pt-28 pb-16 bg-canvas text-ink transition-colors duration-200">
 <section className="w-full max-w-7xl flex flex-col space-y-6">
 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-line dark:border-line">
 <div className="flex flex-col space-y-1">
 <h1 className="text-3xl font-extrabold tracking-tight text-ink flex items-center gap-2.5">
 <StoreIcon className="w-8 h-8 text-ink" />
 <span>{t("title")}</span>
 </h1>
 <p className="text-sm text-subtle dark:text-muted-ink font-medium">
 {t("subtitle")}
 </p>
 </div>

 {storesLoaded && !currentStore ? (
 <BaseLink
 href="/create-store"
 className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white hover:bg-violet-500 shadow-[0_0_18px_rgba(124,58,237,0.28)] font-semibold text-sm transition-all duration-200 ease-in-out shadow-lg shadow-black/5 dark:shadow-black/10 shrink-0"
 >
 <Plus className="w-4 h-4 stroke-[3]" />
 <span>{t("createNewStore")}</span>
 </BaseLink>
 ) : null}
 </div>

 <SubStudy classNameForBox="w-full flex justify-start items-center py-2" />

 {!storesLoaded ? (
 <p className="py-16 text-center text-sm text-subtle" aria-busy="true">{t("loading")}</p>
 ) : !currentStore ? (
 <div className="flex flex-col items-center justify-center p-16 bg-surface text-ink dark:bg-surface dark:text-ink border border-line-accent text-center gap-5 shadow-lg shadow-black/5 dark:shadow-black/10 my-10">
 <div className="p-4 bg-surface text-subtle dark:text-muted-ink">
 <StoreIcon className="w-12 h-12" />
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
 href="/create-store"
 className="mt-2 inline-flex items-center gap-2 px-6 py-3 bg-violet-600 text-white hover:bg-violet-500 shadow-[0_0_18px_rgba(124,58,237,0.28)] font-semibold text-sm transition-all duration-200 ease-in-out shadow-lg shadow-black/5 dark:shadow-black/10"
 >
 <Plus className="w-4 h-4 stroke-[3]" />
 <span>{t("createYourStore")}</span>
 </BaseLink>
 </div>
 ) : (
 <>
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
 {(() => {
 const store = currentStore;
 const storeName =
 store.step1?.storeName || t("untitledStore");
 const storeIdentifier = String(store.id);
 const storeEditorHref = storePageHref(
 store.step1?.storeName?.trim() || storeName,
 );
 const storeDescription = store.step1?.description || "";
 const storeImages = store.step2?.image
 ? [store.step2.image]
 : [];
 const mainImage =
 storeImages[store.step2?.mainImageIndex || 0] ||
 storeImages[0] ||
 "/placeholder.png";
 const storeCategoriesText =
 store.step2?.categories?.map(catalogLabel).join(", ") ||
 t("general");
 const locationText = `${store.step1?.selectedCity || ""}, ${
 store.step1?.selectedCountry || ""
 }`;

 return (
 <div
 key={`mystore-${store.id}`}
 className="flex flex-col overflow-hidden bg-surface text-ink dark:bg-raised dark:text-ink border-2 border-line-accent dark:border-line shadow-lg shadow-black/5 dark:shadow-black/10 hover:shadow-xl transition-all duration-200 ease-in-out group p-5 relative"
 >
 <div className="absolute top-7 end-7 z-10 flex items-center gap-1.5 bg-canvas px-3 py-1 text-xs font-bold text-ink shadow-md">
 <StoreIcon className="w-3.5 h-3.5" />
 <span>{t("storeBadge")}</span>
 </div>

 <div className="relative aspect-video w-full bg-surface overflow-hidden mb-4 border border-line-accent">
 <Image
 src={mainImage}
 alt={storeName}
 fill
 className="object-cover group-hover:scale-105 transition-all duration-200 ease-in-out"
 />
 </div>

 <div className="flex flex-col space-y-4 flex-1 justify-between">
 <div className="flex flex-col space-y-2">
 <span
 title={storeCategoriesText}
 className="text-xs font-semibold text-subtle dark:text-muted-ink uppercase tracking-wider truncate flex items-center gap-1.5"
 >
 <Tag className="w-3.5 h-3.5 shrink-0" />
 <span className="truncate">
 {storeCategoriesText}
 </span>
 </span>

 <h3
 title={storeName}
 className="font-bold text-xl text-ink truncate"
 >
 {storeName}
 </h3>

 <p
 title={storeDescription}
 className="text-xs text-subtle dark:text-muted-ink line-clamp-2 leading-relaxed h-8"
 >
 {storeDescription || t("noDescription")}
 </p>
 </div>

 <div className="flex flex-col space-y-2 pt-3 border-t border-line dark:border-line text-xs text-subtle dark:text-muted-ink">
 {locationText.trim() !== "," && (
 <div className="flex items-center gap-2">
 <MapPin className="w-3.5 h-3.5 shrink-0" />
 <span title={locationText} className="truncate">
 {locationText}
 </span>
 </div>
 )}
 {store.step1?.mobileNumber && (
 <div className="flex items-center gap-2">
 <Phone className="w-3.5 h-3.5 shrink-0" />
 <span className="truncate">
 {store.step1.mobileNumber}
 </span>
 </div>
 )}
 {store.step2?.supportEmail && (
 <div className="flex items-center gap-2">
 <Mail className="w-3.5 h-3.5 shrink-0" />
 <span
 title={store.step2.supportEmail}
 className="truncate"
 >
 {store.step2.supportEmail}
 </span>
 </div>
 )}
 </div>

 <div className="grid grid-cols-2 gap-2 pt-2">
 <BaseLink
 href={`/search/store/${encodeURIComponent(storeIdentifier)}`}
 className="flex items-center justify-center gap-1.5 h-10 px-4 bg-violet-600 text-white hover:bg-violet-500 shadow-[0_0_18px_rgba(124,58,237,0.28)] font-semibold text-xs transition-colors duration-200"
 >
 <ExternalLink className="w-3.5 h-3.5" />
 <span>{t("visitStore")}</span>
 </BaseLink>

 <BaseLink
 href={storeEditorHref}
 className="flex items-center justify-center gap-1.5 h-10 px-4 bg-surface text-ink hover:bg-raised dark:bg-raised dark:text-ink dark:hover:bg-raised font-semibold text-xs transition-colors duration-200"
 >
 <Edit className="w-3.5 h-3.5" />
 <span>{t("editStore")}</span>
 </BaseLink>

 <Button
 type="button"
 onClick={() => handleDeleteStore(storeName)}
 className="flex items-center justify-center gap-1.5 h-10 px-3 bg-red-500/15 text-danger-fg hover:bg-red-500/25 dark:bg-red-950/30 dark:text-danger-fg dark:hover:bg-red-900/40 border border-red-500/30 dark:border-red-900/50 font-semibold text-xs transition-colors duration-200 col-span-2"
 >
 <Trash2 className="w-3.5 h-3.5" />
 <span>{t("deleteStore")}</span>
 </Button>
 </div>
 </div>
 </div>
 );
 })()}
 </div>
 <StoreProductsPanel storeId={currentStore.id} />
 </>
 )}
 </section>
 </main>
 </>
 );
};

export default MyStore;
