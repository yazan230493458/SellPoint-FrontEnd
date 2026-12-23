"use client";

import React, { useEffect, useMemo, useState } from "react";
import { redirect, useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
 Eye,
 FileText,
 Files,
 MoreHorizontal,
 Pencil,
 Plus,
 Store,
} from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import BaseLink from "../../../components/ui/BaseLink";
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAlertStore } from "@/store/alert.store";
import { useStoreStore } from "@/store/store.store";
import { features } from "@/app/[locale]/features";
import { apiRequest, assetUrl } from "@/lib/api";
import {
 apiStoreToActive,
 decodeStoreRouteParam,
 storeDashboardHref,
 storeDesignHref,
 storefrontHref,
 type ApiStore,
} from "@/lib/stores";

if (!features.stores) {
 redirect("/");
}

type PageFilter = "all" | "published" | "drafts";

type ManagedPage = {
 id: string;
 title: string;
 description: string;
 status: "published" | "draft";
 updatedAt: string | null;
 image: string;
 previewHref: string;
 editHref: string;
 detailsHref: string;
};

const UserStorePage = () => {
 const params = useParams();
 const router = useRouter();
 const locale = useLocale();
 const t = useTranslations("StorePages");
 const rawStoreName = Array.isArray(params?.storeName)
 ? params.storeName[0]
 : params?.storeName;
 const storeIdentifier = decodeStoreRouteParam(String(rawStoreName || "")).trim();
 const currentStore = useStoreStore((state) => state.currentStore);
 const setCurrentStore = useStoreStore((state) => state.setCurrentStore);
 const { setTitle, setDescription, onOpen } = useAlertStore();
 const [filter, setFilter] = useState<PageFilter>("all");
 const [updatedAt, setUpdatedAt] = useState<string | null>(null);
 const [isLoading, setIsLoading] = useState(true);

 useEffect(() => {
 if (!storeIdentifier) return;
 setIsLoading(true);
 void apiRequest<{ store: ApiStore }>(
 `/api/stores/${encodeURIComponent(storeIdentifier)}`,
 )
 .then((result) => {
 setCurrentStore(apiStoreToActive(result.store));
 setUpdatedAt(result.store.updatedAt ?? result.store.createdAt ?? null);
 })
 .catch(() => undefined)
 .finally(() => setIsLoading(false));
 }, [setCurrentStore, storeIdentifier]);

 useEffect(() => {
 const resolvedName = currentStore?.step1?.storeName?.trim();
 if (!resolvedName || !storeIdentifier) return;

 const username = (currentStore?.username || "").toLowerCase();
 const matchesIdentifier =
 String(currentStore?.id) === storeIdentifier ||
 username === storeIdentifier.toLowerCase() ||
 resolvedName.toLowerCase() === storeIdentifier.toLowerCase();
 if (!matchesIdentifier || storeIdentifier === resolvedName) return;

 router.replace(storeDashboardHref(resolvedName, "pages"));
 }, [currentStore, router, storeIdentifier]);

 const pages = useMemo<ManagedPage[]>(() => {
 const storeName = currentStore?.step1?.storeName?.trim();
 if (!storeName) return [];

 return [
 {
 id: `store-home-${currentStore?.id ?? storeName}`,
 title: t("homePageTitle"),
 description:
 currentStore?.step1?.description?.trim() || t("homePageDescription"),
 status: "published",
 updatedAt,
 image: currentStore?.step2?.image
 ? assetUrl(currentStore.step2.image)
 : "/placeholder.png",
 previewHref: storefrontHref(storeName),
 editHref: storeDesignHref(storeName),
 detailsHref: `/my-stores/edit/${encodeURIComponent(storeName)}`,
 },
 ];
 }, [currentStore, t, updatedAt]);

 const counts = {
 all: pages.length,
 published: pages.filter((page) => page.status === "published").length,
 drafts: pages.filter((page) => page.status === "draft").length,
 };

 const visiblePages = pages.filter((page) => {
 if (filter === "published") return page.status === "published";
 if (filter === "drafts") return page.status === "draft";
 return true;
 });

 const formatUpdatedAt = (value: string | null) => {
 if (!value) return t("unknownDate");
 const date = new Date(value);
 if (Number.isNaN(date.getTime())) return t("unknownDate");
 return new Intl.DateTimeFormat(locale, {
 year: "numeric",
 month: "short",
 day: "numeric",
 }).format(date);
 };

 const showAlert = (titleText: string, descriptionText: string) => {
 if (setTitle) setTitle(titleText);
 if (setDescription) setDescription(descriptionText);
 if (onOpen) onOpen();
 };

 const filters: Array<{ id: PageFilter; label: string; count: number }> = [
 { id: "all", label: t("filterAll"), count: counts.all },
 { id: "published", label: t("filterPublished"), count: counts.published },
 { id: "drafts", label: t("filterDrafts"), count: counts.drafts },
 ];

 return (
 <>
 <Alert />
 <div className="flex flex-col gap-6">
 <section className="relative overflow-hidden border border-line-accent bg-canvas px-5 py-7 sm:px-8 sm:py-9 shadow-[0_0_40px_rgba(124,58,237,0.16)]">
 <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.35),transparent_42%),radial-gradient(circle_at_bottom_left,rgba(217,70,239,0.16),transparent_36%)]" />
 <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
 <div className="flex items-start gap-4">
 <div className="inline-flex size-14 shrink-0 items-center justify-center bg-violet-600 shadow-[0_0_24px_rgba(139,92,246,0.45)]">
 <Files className="size-7 text-white" />
 </div>
 <div className="flex flex-col gap-2">
 <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
 {t("title")}
 </h1>
 <p className="max-w-2xl text-sm leading-6 text-ink-secondary sm:text-base">
 {t("subtitle")}
 </p>
 </div>
 </div>
 <Button
 type="button"
 onClick={() =>
 showAlert(t("createUnavailableTitle"), t("createUnavailableDescription"))
 }
 className="inline-flex items-center justify-center gap-2 bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(124,58,237,0.4)] hover:bg-violet-500"
 >
 <Plus className="size-4" />
 {t("createPage")}
 </Button>
 </div>
 </section>

 <section className="flex flex-col gap-4 border border-line bg-surface/70 p-4 sm:p-5">
 <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
 <div className="flex flex-wrap gap-2">
 {filters.map((item) => {
 const active = filter === item.id;
 return (
 <Button
 key={item.id}
 type="button"
 onClick={() => setFilter(item.id)}
 className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold border transition-colors ${
 active
 ? "bg-violet-600 text-white border-violet-400/40 shadow-[0_0_16px_rgba(124,58,237,0.3)]"
 : "bg-canvas/60 text-ink-secondary border-line hover:border-violet-400/30 hover:text-ink"
 }`}
 >
 <span>{item.label}</span>
 <span
 className={` px-2 py-0.5 text-xs ${
 active ? "bg-surface/15" : "bg-surface/5"
 }`}
 >
 {item.count}
 </span>
 </Button>
 );
 })}
 </div>
 </div>

 <div className="hidden overflow-x-auto border border-line lg:block">
 <table className="w-full text-start">
 <thead className="bg-canvas/80 text-xs uppercase tracking-wide text-muted-ink">
 <tr>
 <th className="px-4 py-3 font-semibold">{t("preview")}</th>
 <th className="px-4 py-3 font-semibold">{t("pageName")}</th>
 <th className="px-4 py-3 font-semibold">{t("lastUpdated")}</th>
 <th className="px-4 py-3 font-semibold">{t("status")}</th>
 <th className="px-4 py-3 font-semibold">{t("actions")}</th>
 </tr>
 </thead>
 <tbody>
 {isLoading ? (
 <tr>
 <td colSpan={5} className="px-4 py-10">
 <div className="mx-auto h-16 max-w-3xl animate-pulse bg-surface motion-reduce:animate-none" aria-busy="true" />
 <p className="sr-only">{t("loading")}</p>
 </td>
 </tr>
 ) : visiblePages.length === 0 ? (
 <tr>
 <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-ink">
 {t("empty")}
 </td>
 </tr>
 ) : (
 visiblePages.map((page) => (
 <tr
 key={page.id}
 className="border-t border-line bg-canvas/30"
 >
 <td className="px-4 py-4">
 <div className="h-14 w-20 overflow-hidden border border-line bg-surface">
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img
 src={page.image}
 alt={page.title}
 className="h-full w-full object-cover"
 />
 </div>
 </td>
 <td className="px-4 py-4">
 <div className="flex items-start gap-3">
 <div className="mt-0.5 inline-flex size-9 items-center justify-center bg-violet-600/15 text-accent-fg">
 <FileText className="size-4" />
 </div>
 <div className="min-w-0">
 <p className="font-semibold text-ink">{page.title}</p>
 <p className="mt-1 max-w-md truncate text-sm text-muted-ink">
 {page.description}
 </p>
 </div>
 </div>
 </td>
 <td className="px-4 py-4 text-sm text-ink-secondary whitespace-nowrap">
 {formatUpdatedAt(page.updatedAt)}
 </td>
 <td className="px-4 py-4">
 <span
 className={`inline-flex px-2.5 py-1 text-xs font-semibold ${
 page.status === "published"
 ? "bg-emerald-500/15 text-success-fg"
 : "bg-amber-500/15 text-warning-fg"
 }`}
 >
 {page.status === "published"
 ? t("published")
 : t("draft")}
 </span>
 </td>
 <td className="px-4 py-4">
 <div className="flex items-center gap-2">
 <BaseLink
 href={page.previewHref}
 aria-label={t("preview")}
 className="inline-flex size-9 items-center justify-center border border-line bg-surface text-ink-secondary hover:border-violet-400/40 hover:text-ink"
 >
 <Eye className="size-4" />
 </BaseLink>
 <BaseLink
 href={page.editHref}
 aria-label={t("edit")}
 className="inline-flex size-9 items-center justify-center border border-line bg-surface text-ink-secondary hover:border-violet-400/40 hover:text-ink"
 >
 <Pencil className="size-4" />
 </BaseLink>
 <DropdownMenu>
 <DropdownMenuTrigger
 aria-label={t("more")}
 className="inline-flex size-9 items-center justify-center border border-line bg-surface text-ink-secondary hover:border-violet-400/40 hover:text-ink"
 >
 <MoreHorizontal className="size-4" />
 </DropdownMenuTrigger>
 <DropdownMenuContent
 align="end"
 className="min-w-44 border border-line bg-canvas text-ink"
 >
 <DropdownMenuItem
 onClick={() => router.push(page.previewHref)}
 >
 {t("preview")}
 </DropdownMenuItem>
 <DropdownMenuItem
 onClick={() => router.push(page.editHref)}
 >
 {t("edit")}
 </DropdownMenuItem>
 <DropdownMenuItem
 onClick={() => router.push(page.detailsHref)}
 >
 {t("editDetails")}
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 </div>
 </td>
 </tr>
 ))
 )}
 </tbody>
 </table>
 </div>

 <div className="flex flex-col gap-3 lg:hidden">
 {isLoading ? (
 <>
 <div className="h-24 animate-pulse border border-line bg-surface motion-reduce:animate-none" aria-busy="true" />
 <p className="sr-only">{t("loading")}</p>
 </>
 ) : visiblePages.length === 0 ? (
 <div className="flex flex-col items-center gap-2 py-10 text-center">
 <Store className="size-8 text-subtle" />
 <p className="text-sm text-muted-ink">{t("empty")}</p>
 </div>
 ) : (
 visiblePages.map((page) => (
 <article
 key={page.id}
 className="border border-line-accent bg-canvas/50 p-4"
 >
 <div className="flex gap-3">
 <div className="h-16 w-20 overflow-hidden border border-line bg-surface shrink-0">
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img
 src={page.image}
 alt={page.title}
 className="h-full w-full object-cover"
 />
 </div>
 <div className="min-w-0 flex-1">
 <div className="flex items-start justify-between gap-2">
 <div className="min-w-0">
 <p className="font-semibold">{page.title}</p>
 <p className="mt-1 line-clamp-2 text-sm text-muted-ink">
 {page.description}
 </p>
 </div>
 <span
 className={`shrink-0 px-2.5 py-1 text-xs font-semibold ${
 page.status === "published"
 ? "bg-emerald-500/15 text-success-fg"
 : "bg-amber-500/15 text-warning-fg"
 }`}
 >
 {page.status === "published"
 ? t("published")
 : t("draft")}
 </span>
 </div>
 <p className="mt-2 text-xs text-subtle">
 {t("lastUpdated")}: {formatUpdatedAt(page.updatedAt)}
 </p>
 </div>
 </div>
 <div className="mt-4 flex items-center gap-2">
 <BaseLink
 href={page.previewHref}
 className="inline-flex flex-1 items-center justify-center gap-2 border border-line bg-surface px-3 py-2 text-sm"
 >
 <Eye className="size-4" />
 {t("preview")}
 </BaseLink>
 <BaseLink
 href={page.editHref}
 className="inline-flex flex-1 items-center justify-center gap-2 bg-violet-600 px-3 py-2 text-sm font-semibold"
 >
 <Pencil className="size-4" />
 {t("edit")}
 </BaseLink>
 <DropdownMenu>
 <DropdownMenuTrigger
 aria-label={t("more")}
 className="inline-flex size-10 items-center justify-center border border-line bg-surface text-ink-secondary"
 >
 <MoreHorizontal className="size-4" />
 </DropdownMenuTrigger>
 <DropdownMenuContent
 align="end"
 className="min-w-44 border border-line bg-canvas text-ink"
 >
 <DropdownMenuItem
 onClick={() => router.push(page.previewHref)}
 >
 {t("preview")}
 </DropdownMenuItem>
 <DropdownMenuItem
 onClick={() => router.push(page.editHref)}
 >
 {t("edit")}
 </DropdownMenuItem>
 <DropdownMenuItem
 onClick={() => router.push(page.detailsHref)}
 >
 {t("editDetails")}
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 </div>
 </article>
 ))
 )}
 </div>
 </section>
 </div>
 </>
 );
};

export default UserStorePage;
