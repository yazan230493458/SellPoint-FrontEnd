"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Header from "../components/main/Header";
import RequestCard from "../components/main/requests/RequestCard";
import RequestFilters, {
 type RequestFilterState,
} from "../components/main/requests/RequestFilters";
import BaseButton from "../components/ui/BaseButton";
import BaseLink from "../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { parsePriceInput } from "@/lib/format-price";
import { loginHref } from "@/lib/auth-return";
import { useSessionGate } from "@/lib/use-hydrated";
import type { MarketplaceRequest } from "@/lib/requests";

const emptyFilters: RequestFilterState = {
 q: "",
 category: "",
 country: "",
 city: "",
 minBudget: "",
 maxBudget: "",
 sort: "newest",
};

const RequestsPage = () => {
 const t = useTranslations("RequestsPage");
 const { pending, isAuthenticated } = useSessionGate();
 const [filters, setFilters] = useState<RequestFilterState>(emptyFilters);
 const [filtersOpen, setFiltersOpen] = useState(false);
 const [debouncedQ, setDebouncedQ] = useState("");
 const [debouncedMin, setDebouncedMin] = useState("");
 const [debouncedMax, setDebouncedMax] = useState("");
 const [page, setPage] = useState(1);
 const [reloadToken, setReloadToken] = useState(0);
 const [requests, setRequests] = useState<MarketplaceRequest[]>([]);
 const [total, setTotal] = useState(0);
 const [totalPages, setTotalPages] = useState(1);
 const [error, setError] = useState("");

 const parsedMin = parsePriceInput(debouncedMin);
 const parsedMax = parsePriceInput(debouncedMax);
 const liveMin = parsePriceInput(filters.minBudget);
 const liveMax = parsePriceInput(filters.maxBudget);
 const budgetInvalid = Boolean(liveMin && liveMax && Number(liveMin) > Number(liveMax));
 const appliedBudgetInvalid = Boolean(
 parsedMin && parsedMax && Number(parsedMin) > Number(parsedMax),
 );
 const filterError = budgetInvalid ? t("budgetFilterInvalid") : "";

 const requestKey = JSON.stringify({
 debouncedQ,
 category: filters.category,
 country: filters.country,
 city: filters.city,
 parsedMin,
 parsedMax,
 sort: filters.sort,
 page,
 reloadToken,
 });
 const [loadedKey, setLoadedKey] = useState<string | null>(null);
 const loading = loadedKey !== requestKey && !appliedBudgetInvalid && !budgetInvalid;
 const hasActiveFilters = Boolean(
 debouncedQ ||
 filters.category ||
 filters.country ||
 filters.city ||
 debouncedMin ||
 debouncedMax,
 );

 useEffect(() => {
 const next = filters.q.trim().slice(0, 120);
 const timer = window.setTimeout(() => {
 setDebouncedQ((current) => (current === next ? current : next));
 }, 350);
 return () => window.clearTimeout(timer);
 }, [filters.q]);

 useEffect(() => {
 const timer = window.setTimeout(() => {
 setDebouncedMin((current) => (current === filters.minBudget ? current : filters.minBudget));
 setDebouncedMax((current) => (current === filters.maxBudget ? current : filters.maxBudget));
 }, 350);
 return () => window.clearTimeout(timer);
 }, [filters.minBudget, filters.maxBudget]);

 useEffect(() => {
 if (budgetInvalid || appliedBudgetInvalid) return;
 const controller = new AbortController();
 const params = new URLSearchParams();
 if (debouncedQ) params.set("q", debouncedQ);
 if (filters.category) params.set("category", filters.category);
 if (filters.country) params.set("country", filters.country);
 if (filters.city) params.set("city", filters.city);
 if (parsedMin) params.set("minBudget", parsedMin);
 if (parsedMax) params.set("maxBudget", parsedMax);
 params.set("sort", filters.sort);
 params.set("page", String(page));
 params.set("limit", "12");
 void apiRequest<{ requests: MarketplaceRequest[]; total: number; totalPages: number }>(
 `/api/requests?${params.toString()}`,
 )
 .then((result) => {
 if (controller.signal.aborted) return;
 setRequests(result.requests);
 setTotal(result.total || 0);
 setTotalPages(result.totalPages || 1);
 setError("");
 setLoadedKey(requestKey);
 })
 .catch(() => {
 if (controller.signal.aborted) return;
 setRequests([]);
 setTotal(0);
 setTotalPages(1);
 setError(t("loadFailed"));
 setLoadedKey(requestKey);
 });
 return () => controller.abort();
 }, [
 appliedBudgetInvalid,
 budgetInvalid,
 debouncedQ,
 filters.category,
 filters.country,
 filters.city,
 filters.sort,
 parsedMin,
 parsedMax,
 page,
 requestKey,
 t,
 ]);

 const updateFilters = (patch: Partial<RequestFilterState>) => {
 const next = { ...filters, ...patch };
 if (
 next.q === filters.q &&
 next.category === filters.category &&
 next.country === filters.country &&
 next.city === filters.city &&
 next.minBudget === filters.minBudget &&
 next.maxBudget === filters.maxBudget &&
 next.sort === filters.sort
 ) {
 return;
 }
 setFilters(next);
 setPage(1);
 if (patch.q === "") setDebouncedQ("");
 if (patch.minBudget === "") setDebouncedMin("");
 if (patch.maxBudget === "") setDebouncedMax("");
 };

 const clearFilters = () => {
 setFilters(emptyFilters);
 setDebouncedQ("");
 setDebouncedMin("");
 setDebouncedMax("");
 setPage(1);
 };

 return (
 <>
 <Header />
 <main className="sp-page-gutter mt-30 flex min-h-dvh flex-col items-center bg-canvas pb-16 text-ink">
 <section className="flex w-full max-w-7xl flex-col gap-6 py-6">
 <div className="flex flex-col gap-4 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
 <div>
 <h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1>
 <p className="mt-1 text-sm text-subtle">{t("subtitle")}</p>
 </div>
 <BaseLink
 href={pending || isAuthenticated ? "/requests/create" : loginHref("/requests/create")}
 className="inline-flex items-center justify-center bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
 >
 {t("create")}
 </BaseLink>
 </div>

 <RequestFilters
 values={filters}
 filtersOpen={filtersOpen}
 budgetError={filterError}
 onFiltersOpenChange={setFiltersOpen}
 onChange={updateFilters}
 onClear={clearFilters}
 />

 {!loading && !error && !budgetInvalid ? (
 <p className="text-sm text-subtle">{t("results", { count: total })}</p>
 ) : null}

 {loading ? (
 <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-live="polite">
 <p className="sr-only">{t("loading")}</p>
 {Array.from({ length: 6 }).map((_, index) => (
 <div key={index} className="overflow-hidden border border-line-accent bg-surface">
 <div className="aspect-video animate-pulse bg-raised" />
 <div className="flex flex-col gap-3 p-5">
 <div className="h-4 w-1/3 animate-pulse bg-raised" />
 <div className="h-6 w-3/4 animate-pulse bg-raised" />
 <div className="h-4 w-full animate-pulse bg-raised" />
 <div className="h-4 w-1/2 animate-pulse bg-raised" />
 </div>
 </div>
 ))}
 </div>
 ) : error ? (
 <div className="sp-empty">
 <p className="text-sm text-subtle">{error}</p>
 <BaseButton
 type="button"
 className="bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
 onClick={() => setReloadToken((current) => current + 1)}
 >
 {t("retry")}
 </BaseButton>
 </div>
 ) : budgetInvalid ? (
 <div className="sp-empty">
 <p className="text-sm text-subtle">{t("budgetFilterInvalid")}</p>
 </div>
 ) : requests.length === 0 ? (
 <div className="sp-empty">
 <h2 className="text-xl font-bold">
 {hasActiveFilters ? t("emptyFilteredTitle") : t("emptyTitle")}
 </h2>
 <p className="mt-2 text-sm text-subtle">
 {hasActiveFilters ? t("emptyFilteredDescription") : t("emptyDescription")}
 </p>
 {hasActiveFilters ? (
 <BaseButton
 type="button"
 className="border border-line px-4 py-2 text-sm"
 onClick={clearFilters}
 >
 {t("clearFilters")}
 </BaseButton>
 ) : (
 <BaseLink
 href={pending || isAuthenticated ? "/requests/create" : loginHref("/requests/create")}
 className="bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
 >
 {t("create")}
 </BaseLink>
 )}
 </div>
 ) : (
 <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
 {requests.map((request) => (
 <RequestCard key={request.id} request={request} />
 ))}
 </div>
 )}

 {!loading && !error && totalPages > 1 ? (
 <div className="flex items-center justify-center gap-3">
 <BaseButton
 type="button"
 disabled={page <= 1}
 onClick={() => setPage((current) => Math.max(1, current - 1))}
 className="border border-line px-4 py-2 text-sm"
 >
 {t("previous")}
 </BaseButton>
 <span className="text-sm text-subtle">
 {t("page", { page, total: totalPages })}
 </span>
 <BaseButton
 type="button"
 disabled={page >= totalPages}
 onClick={() => setPage((current) => current + 1)}
 className="border border-line px-4 py-2 text-sm"
 >
 {t("next")}
 </BaseButton>
 </div>
 ) : null}
 </section>
 </main>
 </>
 );
};

export default RequestsPage;
