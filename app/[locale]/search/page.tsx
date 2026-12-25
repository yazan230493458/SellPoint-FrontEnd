"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useCatalogLabel } from "@/lib/use-catalog-label";
import { assetUrl, ApiError } from "@/lib/api";
import { isSafeImageSrc } from "@/lib/safe-href";
import { createBorder } from "@/lib/border";
import SubStudy from "../components/ui/SubStudy";
import Header from "../components/main/Header";
import SearchFilters, {
 type SearchFilterState,
} from "../components/main/search/SearchFilters";
import {
 ClipboardList,
 Flag,
 ShoppingBag,
 Sparkles,
 Store,
} from "lucide-react";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import BaseButton from "../components/ui/BaseButton";
import { useUserStore } from "@/store/user.store";
import { formatPrice } from "@/lib/format-price";
import ReportDialog from "../components/ui/ReportDialog";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
 loadGlobalSearch,
 parseSearchType,
 type GlobalSearchItem,
 type SearchSortValue,
} from "@/lib/global-search";
import { requestHref } from "@/lib/requests";
import ServiceCard from "../components/freelance/ServiceCard";
import ProjectCard from "../components/freelance/ProjectCard";

const emptyFilters: Omit<SearchFilterState, "type" | "category"> = {
 country: "",
 city: "",
 minPrice: "",
 maxPrice: "",
 sort: "newest",
};

const SearchPageContent = () => {
 const t = useTranslations("SearchPage");
 const locale = useLocale();
 const catalogLabel = useCatalogLabel();
 const router = useRouter();
 const pathname = usePathname();
 const searchParams = useSearchParams();
 const query = searchParams.get("q")?.trim() ?? "";
 const typeFilter = parseSearchType(searchParams.get("type"));
 const categoryParam = searchParams.get("category")?.trim() ?? "";
 const [filters, setFilters] = useState(emptyFilters);
 const [filtersOpen, setFiltersOpen] = useState(false);
 const [debouncedMin, setDebouncedMin] = useState("");
 const [debouncedMax, setDebouncedMax] = useState("");
 const [page, setPage] = useState(1);
 const [reloadToken, setReloadToken] = useState(0);
 const [reportId, setReportId] = useState<number | null>(null);
 const currentUserId = useUserStore((state) => state.user?.id);
 const isAuthenticated = useUserStore((state) => state.isAuthenticated);
 const [results, setResults] = useState<GlobalSearchItem[]>([]);
 const [total, setTotal] = useState(0);
 const [totalPages, setTotalPages] = useState(1);
 const [error, setError] = useState("");
 const [seenQueryKey, setSeenQueryKey] = useState(`${query}|${typeFilter}|${categoryParam}`);

 const queryKey = `${query}|${typeFilter}|${categoryParam}`;
 if (seenQueryKey !== queryKey) {
 setSeenQueryKey(queryKey);
 setPage(1);
 }

 const values: SearchFilterState = {
 type: typeFilter,
 category: categoryParam,
 ...filters,
 sort:
 typeFilter === "stores" && filters.sort !== "newest" ? "newest" : filters.sort,
 };

 const liveMin = values.minPrice;
 const liveMax = values.maxPrice;
 const priceInvalid = Boolean(
 values.type !== "stores" && liveMin && liveMax && Number(liveMin) > Number(liveMax),
 );
 const appliedPriceInvalid = Boolean(
 values.type !== "stores" &&
 debouncedMin &&
 debouncedMax &&
 Number(debouncedMin) > Number(debouncedMax),
 );
 const priceError = priceInvalid ? t("priceFilterInvalid") : "";

 const requestKey = JSON.stringify({
 query,
 typeFilter,
 categoryParam,
 country: filters.country,
 city: filters.city,
 debouncedMin: values.type === "stores" ? "" : debouncedMin,
 debouncedMax: values.type === "stores" ? "" : debouncedMax,
 sort: values.sort,
 page,
 reloadToken,
 });
 const [loadedKey, setLoadedKey] = useState<string | null>(null);
 const loading = loadedKey !== requestKey && !priceInvalid && !appliedPriceInvalid;

 useEffect(() => {
 const timer = window.setTimeout(() => {
 setDebouncedMin((current) => (current === filters.minPrice ? current : filters.minPrice));
 setDebouncedMax((current) => (current === filters.maxPrice ? current : filters.maxPrice));
 }, 350);
 return () => window.clearTimeout(timer);
 }, [filters.minPrice, filters.maxPrice]);

 useEffect(() => {
 if (priceInvalid || appliedPriceInvalid) return;
 const controller = new AbortController();
 void loadGlobalSearch({
 q: query,
 type: typeFilter,
 category: categoryParam,
 country: filters.country,
 city: filters.city,
 minPrice: typeFilter === "stores" ? "" : debouncedMin,
 maxPrice: typeFilter === "stores" ? "" : debouncedMax,
 sort: values.sort,
 page,
 limit: 12,
 })
 .then((result) => {
 if (controller.signal.aborted) return;
 setResults(result.results);
 setTotal(result.total);
 setTotalPages(result.totalPages);
 setError("");
 setLoadedKey(requestKey);
 })
 .catch((reason: unknown) => {
 if (controller.signal.aborted) return;
 setResults([]);
 setTotal(0);
 setTotalPages(1);
 setError(
 reason instanceof ApiError && reason.status === 429
 ? t("rateLimited")
 : reason instanceof ApiError
 ? reason.message
 : t("loadError"),
 );
 setLoadedKey(requestKey);
 });
 return () => controller.abort();
 }, [
 appliedPriceInvalid,
 categoryParam,
 debouncedMax,
 debouncedMin,
 filters.city,
 filters.country,
 page,
 priceInvalid,
 query,
 reloadToken,
 requestKey,
 t,
 typeFilter,
 values.sort,
 ]);

 const replaceSearch = (next: { q?: string; type?: string; category?: string }) => {
 const params = new URLSearchParams();
 const nextQuery = next.q ?? query;
 const nextType = next.type ?? typeFilter;
 const nextCategory = next.category ?? categoryParam;
 if (nextQuery) params.set("q", nextQuery);
 if (nextType && nextType !== "all") params.set("type", nextType);
 if (nextCategory) params.set("category", nextCategory);
 const search = params.toString();
 router.replace(search ? `${pathname}?${search}` : pathname);
 };

 const updateFilters = (patch: Partial<SearchFilterState>) => {
 const nextType = patch.type ?? typeFilter;
 const nextCategory = patch.category ?? categoryParam;
 const nextFilters = {
 country: patch.country ?? filters.country,
 city: patch.city ?? filters.city,
 minPrice: patch.minPrice ?? filters.minPrice,
 maxPrice: patch.maxPrice ?? filters.maxPrice,
 sort: (patch.sort ?? filters.sort) as SearchSortValue,
 };
 if (nextType === "stores") {
 nextFilters.minPrice = "";
 nextFilters.maxPrice = "";
 if (nextFilters.sort !== "newest") nextFilters.sort = "newest";
 }
 const unchanged =
 nextType === typeFilter &&
 nextCategory === categoryParam &&
 nextFilters.country === filters.country &&
 nextFilters.city === filters.city &&
 nextFilters.minPrice === filters.minPrice &&
 nextFilters.maxPrice === filters.maxPrice &&
 nextFilters.sort === filters.sort;
 if (unchanged) return;
 setFilters(nextFilters);
 setPage(1);
 if (patch.minPrice === "") setDebouncedMin("");
 if (patch.maxPrice === "" || nextType === "stores") {
 setDebouncedMin(nextFilters.minPrice);
 setDebouncedMax(nextFilters.maxPrice);
 }
 if (nextType !== typeFilter || nextCategory !== categoryParam) {
 replaceSearch({ type: nextType, category: nextCategory });
 }
 };

 const clearFilters = () => {
 setFilters(emptyFilters);
 setDebouncedMin("");
 setDebouncedMax("");
 setPage(1);
 replaceSearch({ type: "all", category: "" });
 };

 const emptyMessage =
 typeFilter === "stores"
 ? t("noStoresFound")
 : typeFilter === "ads"
 ? t("noAdsFound")
 : typeFilter === "requests"
 ? t("noRequestsFound")
 : typeFilter === "services"
 ? t("noServicesFound")
 : typeFilter === "projects"
 ? t("noProjectsFound")
 : t("noResults");

 const filterProps = {
 query,
 values,
 filtersOpen,
 priceError,
 onFiltersOpenChange: setFiltersOpen,
 onChange: updateFilters,
 onClear: clearFilters,
 onClearQuery: () => replaceSearch({ q: "" }),
 };

 return (
 <>
 <Header />
 <main className="mt-30 flex min-h-dvh w-full flex-col items-center gap-5 px-4 pb-16 pt-2 text-ink sm:px-5 lg:flex-row lg:items-start">
 <SearchFilters {...filterProps} placement="sidebar" />
 <section className="flex w-full min-w-0 flex-1 flex-col gap-5">
 <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
 <SubStudy classNameForBox="flex w-full min-w-0 justify-start items-center py-2 sm:py-5" />
 <div className="flex items-center justify-between gap-3 sm:justify-end">
 <SearchFilters {...filterProps} placement="toolbar" />
 <h2 className="shrink-0 text-xl font-bold tracking-tight whitespace-nowrap sm:text-2xl">
 {!loading && !error && !priceInvalid ? t("results", { count: total }) : t("loading")}
 </h2>
 </div>
 </div>
 <SearchFilters {...filterProps} placement="chips" />
 {loading ? (
 <div
 className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
 aria-live="polite"
 aria-busy="true"
 >
 <p className="sr-only">{t("loading")}</p>
 {[0, 1, 2, 3, 4, 5].map((item) => (
 <div
 key={item}
 className="h-64 animate-pulse border border-line-accent bg-surface"
 />
 ))}
 </div>
 ) : null}
 {error ? (
 <div className="flex flex-col items-start gap-3 border border-red-500/30 bg-red-500/10 px-4 py-3" role="alert">
 <p className="text-sm text-danger-fg">{error}</p>
 <BaseButton
 type="button"
 className="bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
 onClick={() => setReloadToken((current) => current + 1)}
 >
 {t("retry")}
 </BaseButton>
 </div>
 ) : null}
 {priceInvalid ? (
 <div className="sp-empty">
 <p className="text-sm leading-7 text-muted-ink">{t("priceFilterInvalid")}</p>
 </div>
 ) : null}
 {!loading && !error && !priceInvalid && results.length === 0 ? (
 <div className="sp-empty">
 <p className="text-sm leading-7 text-muted-ink">{emptyMessage}</p>
 </div>
 ) : !loading && !error && !priceInvalid ? (
 <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
 {results.map((result) => {
 if (result.kind === "store") {
 const store = result.store;
 const image = assetUrl(store.image);
 const safeImage = isSafeImageSrc(image) ? image : "/placeholder.png";
 const storeCategories =
 store.categories.map(catalogLabel).filter(Boolean).join(", ") || t("general");
 const storeHref = `/search/store/${encodeURIComponent(String(store.id))}`;

 return createBorder(
 <article
 key={`store-${store.id}`}
 className="relative flex flex-col overflow-hidden bg-surface shadow-lg"
 >
 <BaseLink href={storeHref} className="flex flex-col p-5">
 <div className="absolute top-6 end-6 z-10 flex items-center gap-1.5 bg-raised/80 px-3 py-1 text-xs font-semibold text-ink">
 <Store className="size-3.5" aria-hidden />
 <span>{t("store")}</span>
 </div>
 <div className="relative mb-4 aspect-video w-full overflow-hidden bg-surface">
 <Image
 src={safeImage}
 alt={store.storeName}
 fill
 unoptimized
 className="object-cover"
 />
 </div>
 <span className="truncate text-xs font-semibold uppercase text-subtle">
 {storeCategories}
 </span>
 <h3 className="truncate text-lg font-bold">{store.storeName}</h3>
 <p className="line-clamp-2 text-xs text-subtle">{store.description}</p>
 <div className="mt-3 flex items-center justify-between border-t border-line pt-4">
 <span className="text-lg font-extrabold">{t("store")}</span>
 <span className="max-w-32 truncate text-xs text-subtle">
 {store.selectedCity}, {store.selectedCountry}
 </span>
 </div>
 </BaseLink>
 </article>,
 );
 }

 if (result.kind === "service") {
 return <ServiceCard key={`service-${result.service.id}`} service={result.service} />;
 }

 if (result.kind === "project") {
 return <ProjectCard key={`project-${result.project.id}`} project={result.project} />;
 }

 if (result.kind === "request") {
 const request = result.request;
 const image = request.attachments[0]?.url;
 const safeImage =
 image && isSafeImageSrc(assetUrl(image)) ? assetUrl(image) : "/placeholder.png";
 const published = new Date(request.createdAt);
 const publishedLabel = Number.isNaN(published.getTime())
 ? ""
 : new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(published);

 return createBorder(
 <article
 key={`request-${request.id}`}
 className="relative flex flex-col overflow-hidden bg-surface shadow-lg"
 >
 <BaseLink href={requestHref(request.id)} className="flex flex-col p-5">
 <div className="absolute top-6 end-6 z-10 flex items-center gap-1.5 bg-raised/80 px-3 py-1 text-xs font-semibold text-ink">
 <ClipboardList className="size-3.5" aria-hidden />
 <span>{t("request")}</span>
 </div>
 <div className="relative mb-4 aspect-video w-full overflow-hidden bg-surface">
 <Image
 src={safeImage}
 alt={request.title}
 fill
 unoptimized
 className="object-cover"
 />
 </div>
 <span className="truncate text-xs font-semibold uppercase text-subtle">
 {catalogLabel(request.category)}
 </span>
 <h3 className="truncate text-lg font-bold">{request.title}</h3>
 <p className="line-clamp-2 text-xs text-subtle">{request.description}</p>
 <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-4">
 <span className="text-lg font-extrabold" dir="ltr">
 {formatPrice(request.budgetMin)} – {formatPrice(request.budgetMax)} {request.currency}
 </span>
 <span className="max-w-32 truncate text-xs text-subtle">
 {request.selectedCity}, {request.selectedCountry}
 </span>
 </div>
 {publishedLabel ? (
 <p className="mt-2 text-xs text-subtle">{publishedLabel}</p>
 ) : null}
 </BaseLink>
 </article>,
 );
 }

 const ad = result.ad;
 const image = assetUrl(ad.images[ad.mainImageIndex] ?? ad.images[0]);
 const safeImage = isSafeImageSrc(image) ? image : "/placeholder.png";
 return createBorder(
 <article
 key={`ad-${ad.id}`}
 className="relative flex flex-col overflow-hidden bg-surface shadow-lg"
 >
 <BaseLink href={`/search/ad/${ad.id}`} className="flex flex-col p-5">
 {ad.featuredActive ? (
 <div className="absolute top-6 start-6 z-10 flex items-center gap-1.5 bg-violet-600 px-3 py-1 text-xs font-bold text-white">
 <Sparkles className="size-3.5" aria-hidden />
 <span>{t("featuredAd")}</span>
 </div>
 ) : null}
 <div className="absolute top-6 end-6 z-10 flex items-center gap-1.5 bg-raised/80 px-3 py-1 text-xs font-semibold text-ink">
 <ShoppingBag className="size-3.5" aria-hidden />
 <span>{t("ad")}</span>
 </div>
 <div className="relative mb-4 aspect-video w-full overflow-hidden bg-surface">
 <Image
 src={safeImage}
 alt={ad.adName}
 fill
 unoptimized
 className="object-cover"
 />
 </div>
 <span className="truncate text-xs font-semibold uppercase text-subtle">
 {catalogLabel(ad.category)}
 </span>
 <h3 className="truncate text-lg font-bold">{ad.adName}</h3>
 <p className="line-clamp-2 text-xs text-subtle">{ad.description}</p>
 <div className="mt-3 flex items-center justify-between border-t border-line pt-4">
 <span className="text-lg font-extrabold">
 {ad.showPrice
 ? `${formatPrice(ad.price)} ${t("currency")}`
 : t("priceOnRequest")}
 </span>
 <span className="max-w-32 truncate text-xs text-subtle">
 {ad.selectedCity}, {ad.selectedCountry}
 </span>
 </div>
 </BaseLink>
 {isAuthenticated && String(ad.userId ?? "") !== String(currentUserId ?? "") ? (
 <BaseButton
 type="button"
 variant="outline"
 onClick={() => setReportId(ad.id)}
 className="mx-5 mb-4 inline-flex h-8 min-h-8 w-fit items-center gap-1 self-end border border-line px-2 py-1 text-xs font-medium text-ink-secondary"
 >
 <Flag className="size-3.5" aria-hidden />
 {t("reportAd")}
 </BaseButton>
 ) : null}
 </article>,
 );
 })}
 </div>
 ) : null}
 {!loading && !error && !priceInvalid && totalPages > 1 ? (
 <div className="flex items-center justify-center gap-3">
 <BaseButton
 type="button"
 variant="outline"
 disabled={page <= 1}
 onClick={() => setPage((current) => Math.max(1, current - 1))}
 className="h-10 border border-line px-4 text-sm"
 >
 {t("previous")}
 </BaseButton>
 <span className="text-sm text-subtle">{t("page", { page, total: totalPages })}</span>
 <BaseButton
 type="button"
 variant="outline"
 disabled={page >= totalPages}
 onClick={() => setPage((current) => current + 1)}
 className="h-10 border border-line px-4 text-sm"
 >
 {t("next")}
 </BaseButton>
 </div>
 ) : null}
 </section>
 </main>
 {reportId ? (
 <ReportDialog
 targetType="AD"
 targetId={reportId}
 open
 onClose={() => setReportId(null)}
 />
 ) : null}
 </>
 );
};

const SearchPageFallback = () => (
 <main className="mt-30 flex min-h-dvh w-full items-center justify-center p-4 text-subtle">
 <div className="h-10 w-10 animate-pulse bg-raised" />
 </main>
);

const SearchPage = () => (
 <Suspense fallback={<SearchPageFallback />}>
 <SearchPageContent />
 </Suspense>
);

export default SearchPage;
