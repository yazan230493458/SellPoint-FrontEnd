"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Store from "../../../components/main/Store";
import Ad from "../../../components/main/Ad";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import Header from "../../../components/main/Header";
import { triggerNotificationByPreference } from "@/utils/notifications";
import { useHydrated } from "@/lib/use-hydrated";
import { features } from "@/app/[locale]/features";

const resolveSearchTarget = (type: string, name: string) => {
 if (!type) {
 return {
 contentType: "general" as const,
 entityName: "",
 };
 }

 const typeIndicator = type.toLowerCase();
 const entityName = name ? decodeURIComponent(name) : "";

 if (
 features.stores &&
 (typeIndicator === "store" ||
 typeIndicator === "stores" ||
 typeIndicator === "bl")
 ) {
 return { contentType: "store" as const, entityName };
 }

 if (typeIndicator === "ad" || typeIndicator === "ads") {
 return { contentType: "ad" as const, entityName };
 }

 return { contentType: "general" as const, entityName };
};

export default function SearchResultPage() {
 const t = useTranslations("SearchPage");
 const params = useParams();
 const mounted = useHydrated();

 const type = (params?.type as string) || "";
 const name = (params?.name as string) || "";
 const { contentType, entityName } = resolveSearchTarget(type, name);

 const handleNewCommentNotification = async (
 commentText: string,
 commenterName: string,
 ) => {
 if (contentType === "ad") {
 await triggerNotificationByPreference(
 "reviewsAndRatings",
 t("newCommentOnAd", { entityName }),
 {
 body: `${commenterName}: ${commentText}`,
 icon: "/favicon.ico",
 },
 );
 }
 };

 if (!mounted) {
 return (
 <>
 <Header />
 <main className="mt-30 flex min-h-dvh items-center justify-center px-4 pb-16">
 <div className="flex w-full max-w-md flex-col items-center gap-4 border border-line-accent bg-surface p-12 text-center shadow-[0_0_24px_rgba(124,58,237,0.12)]" aria-busy="true">
 <div className="h-12 w-12 animate-pulse bg-raised motion-reduce:animate-none" />
 </div>
 </main>
 </>
 );
 }

 return (
 <main className="min-h-dvh">
 {contentType === "store" ? (
 <>
 <Header />
 <div className="mt-30 flex min-h-dvh w-full flex-col items-center px-4 pb-16 sm:px-6 lg:px-8">
 <div className="w-full max-w-7xl">
 <Store query={`${type}/${name}`} entityName={entityName} />
 </div>
 </div>
 </>
 ) : contentType === "ad" ? (
 <Ad
 query={`${type}/${name}`}
 entityName={entityName}
 onCommentAdded={handleNewCommentNotification}
 />
 ) : (
 <>
 <Header />
 <div className="mt-30 flex min-h-dvh items-start justify-center px-4 pb-16">
 <div className="flex w-full max-w-lg flex-col items-center gap-4 border border-line-accent bg-surface p-12 text-center shadow-[0_0_24px_rgba(124,58,237,0.12)]">
 <div className="bg-raised p-4 text-ink-secondary">
 <Search className="h-8 w-8" />
 </div>
 <h2 className="text-xl font-bold text-ink">
 {t("searchQuery", { name: entityName || t("emptyQuery") })}
 </h2>
 <p className="max-w-md text-sm leading-6 text-muted-ink">
 {t("invalidRoute", {
 storeExample: t("storeExample"),
 adExample: t("adExample"),
 })}
 </p>
 </div>
 </div>
 </>
 )}
 </main>
 );
}
