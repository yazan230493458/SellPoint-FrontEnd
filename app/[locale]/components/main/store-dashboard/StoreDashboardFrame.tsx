"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { redirect } from "next/navigation";
import StoreAside from "@/app/[locale]/components/main/StoreAside";
import { features } from "@/app/[locale]/features";
import { apiRequest } from "@/lib/api";
import { loginHref } from "@/lib/auth-return";
import {
 apiStoreToActive,
 decodeStoreRouteParam,
 storefrontHref,
 storePageHref,
 type ApiStore,
} from "@/lib/stores";
import { useStoreStore } from "@/store/store.store";
import { useSessionGate } from "@/lib/use-hydrated";
import { usePathname, useRouter } from "@/i18n/navigation";

if (!features.stores) {
 redirect("/");
}

const StoreDashboardFrame = ({ children }: { children: React.ReactNode }) => {
 const params = useParams();
 const router = useRouter();
 const pathname = usePathname();
 const t = useTranslations("StoreDashboard");
 const rawStoreName = Array.isArray(params?.storeName)
 ? params.storeName[0]
 : params?.storeName;
 const storeIdentifier = decodeStoreRouteParam(String(rawStoreName || "")).trim();
 const { pending, isAuthenticated } = useSessionGate();
 const setCurrentStore = useStoreStore((state) => state.setCurrentStore);
 const currentStore = useStoreStore((state) => state.currentStore);
 const [collapsed, setCollapsed] = useState(false);
 const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");

 useEffect(() => {
 if (pending) return;
 if (!isAuthenticated) {
 router.replace(loginHref(pathname || `/stores/${encodeURIComponent(storeIdentifier)}`));
 return;
 }
 if (!storeIdentifier) {
 setStatus("missing");
 return;
 }

 let active = true;
 setStatus("loading");
 void Promise.all([
 apiRequest<{ store: ApiStore }>(`/api/stores/${encodeURIComponent(storeIdentifier)}`),
 apiRequest<{ stores: ApiStore[] }>("/api/stores/mine"),
 ])
 .then(([storeResult, mineResult]) => {
 if (!active) return;
 const owned = mineResult.stores.find((store) => store.id === storeResult.store.id);
 if (!owned) {
 router.replace(storefrontHref(storeResult.store.storeName));
 return;
 }
 const activeStore = apiStoreToActive(owned);
 setCurrentStore(activeStore);
 const resolvedName = owned.storeName.trim();
 if (resolvedName && storeIdentifier !== resolvedName) {
 const suffix = window.location.pathname.split(`/stores/`)[1]?.split("/").slice(1).join("/") ?? "";
 router.replace(`${storePageHref(resolvedName)}${suffix ? `/${suffix}` : ""}`);
 }
 setStatus("ready");
 })
 .catch(() => {
 if (active) setStatus("missing");
 });

 return () => {
 active = false;
 };
 }, [isAuthenticated, pathname, pending, router, setCurrentStore, storeIdentifier]);

 if (pending || status === "loading") {
 return (
 <div className="flex min-h-dvh items-center justify-center bg-canvas text-ink">
 <div className="h-16 w-64 animate-pulse bg-surface motion-reduce:animate-none" aria-busy="true" />
 <span className="sr-only">{t("loading")}</span>
 </div>
 );
 }

 if (status === "missing" || !currentStore) {
 return (
 <div className="flex min-h-dvh items-center justify-center bg-canvas p-6 text-ink">
 <div className="max-w-md border border-line-accent bg-surface p-6 text-center">
 <p className="text-lg font-semibold">{t("missingTitle")}</p>
 <p className="mt-2 text-sm text-muted-ink">{t("missingDescription")}</p>
 </div>
 </div>
 );
 }

 return (
 <div className="min-h-dvh bg-canvas text-ink">
 <StoreAside collapsed={collapsed} onCollapsedChange={setCollapsed} />
 <main
 className={`min-h-dvh pt-14 lg:pt-0 ${collapsed ? "lg:ps-20" : "lg:ps-72"}`}
 >
 <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
 {children}
 </div>
 </main>
 </div>
 );
};

export default StoreDashboardFrame;
