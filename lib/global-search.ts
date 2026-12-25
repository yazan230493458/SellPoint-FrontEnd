import { apiRequest } from "@/lib/api";
import type { ApiAd } from "@/lib/ads";
import type { MarketplaceRequest } from "@/lib/requests";
import type { FreelanceProjectCard, FreelanceServiceCard } from "@/lib/freelance";
import type { ApiSearchStore } from "@/lib/stores";
import { categoryOptions } from "@/data/CategoriesData";

export type SearchContentType = "all" | "ads" | "stores" | "requests" | "services" | "projects";
export type SearchSortValue = "newest" | "price_asc" | "price_desc" | "views";

export type GlobalSearchItem =
 | { kind: "ad"; ad: ApiAd }
 | { kind: "store"; store: ApiSearchStore }
 | { kind: "request"; request: MarketplaceRequest }
 | { kind: "service"; service: FreelanceServiceCard }
 | { kind: "project"; project: FreelanceProjectCard };

export type GlobalSearchQuery = {
 q: string;
 type: SearchContentType;
 category: string;
 country: string;
 city: string;
 minPrice: string;
 maxPrice: string;
 sort: SearchSortValue;
 page: number;
 limit: number;
};

type Paged<T> = {
 items: T[];
 total: number;
 totalPages: number;
};

const FETCH_LIMIT = 50;
const MAX_PAGES = 8;

const requestSort = (sort: SearchSortValue) => {
 if (sort === "price_asc") return "budget_asc";
 if (sort === "price_desc") return "budget_desc";
 if (sort === "views") return "views";
 return "newest";
};

const categoryGroupItems = (category: string) =>
 categoryOptions.find((group) => group.value === category)?.items ?? null;

const createdAt = (value?: string) => {
 const time = value ? new Date(value).getTime() : 0;
 return Number.isFinite(time) ? time : 0;
};

const adPrice = (ad: ApiAd) => {
 const price = Number(ad.price);
 return Number.isFinite(price) ? price : 0;
};

const requestPrice = (request: MarketplaceRequest, sort: SearchSortValue) => {
 const value = Number(sort === "price_desc" ? request.budgetMax : request.budgetMin);
 return Number.isFinite(value) ? value : 0;
};

const itemDate = (item: GlobalSearchItem) => {
 if (item.kind === "ad") return createdAt(item.ad.createdAt);
 if (item.kind === "store") return createdAt(item.store.createdAt);
 if (item.kind === "service") return createdAt(item.service.createdAt);
 if (item.kind === "project") return createdAt(item.project.createdAt);
 return createdAt(item.request.createdAt);
};

const itemViews = (item: GlobalSearchItem) => {
 if (item.kind === "ad") return item.ad.views ?? 0;
 if (item.kind === "request") return item.request.views;
 if (item.kind === "service") return item.service.views ?? 0;
 if (item.kind === "project") return item.project.views ?? 0;
 return 0;
};

const itemPrice = (item: GlobalSearchItem, sort: SearchSortValue) => {
 if (item.kind === "ad") return adPrice(item.ad);
 if (item.kind === "request") return requestPrice(item.request, sort);
 if (item.kind === "service") return Number(item.service.price) || 0;
 if (item.kind === "project") {
 const value = Number(sort === "price_desc" ? item.project.budgetMax : item.project.budgetMin);
 return Number.isFinite(value) ? value : 0;
 }
 return 0;
};

const appendParams = (params: URLSearchParams, query: GlobalSearchQuery) => {
 if (query.q) params.set("q", query.q.slice(0, 120));
 if (query.category) params.set("category", query.category);
 if (query.country) params.set("country", query.country);
 if (query.city) params.set("city", query.city);
 params.set("sort", query.sort);
};

const loadPages = async <T>(
 loadPage: (page: number) => Promise<Paged<T>>,
): Promise<T[]> => {
 const first = await loadPage(1);
 const items = [...first.items];
 const pages = Math.min(Math.max(first.totalPages || 1, 1), MAX_PAGES);
 for (let page = 2; page <= pages; page += 1) {
 const next = await loadPage(page);
 items.push(...next.items);
 }
 return items;
};

const loadSearchPage = async (
 endpoint: "/api/search" | "/api/search/ads" | "/api/search/stores",
 query: GlobalSearchQuery,
 page: number,
 limit: number,
) => {
 const params = new URLSearchParams();
 appendParams(params, query);
 if (query.type !== "stores") {
 if (query.minPrice) params.set("minPrice", query.minPrice);
 if (query.maxPrice) params.set("maxPrice", query.maxPrice);
 }
 params.set("page", String(page));
 params.set("limit", String(limit));
 return apiRequest<{
 ads?: ApiAd[];
 stores?: ApiSearchStore[];
 results?: Array<{ kind: "ad"; ad: ApiAd } | { kind: "store"; store: ApiSearchStore }>;
 total: number;
 totalPages?: number;
 }>(`${endpoint}?${params.toString()}`, { auth: false });
};

const loadRequestPage = async (query: GlobalSearchQuery, page: number, limit: number) => {
 const params = new URLSearchParams();
 if (query.q) params.set("q", query.q.slice(0, 120));
 if (query.category) params.set("category", query.category);
 if (query.country) params.set("country", query.country);
 if (query.city) params.set("city", query.city);
 if (query.minPrice) params.set("minBudget", query.minPrice);
 if (query.maxPrice) params.set("maxBudget", query.maxPrice);
 params.set("sort", requestSort(query.sort));
 params.set("page", String(page));
 params.set("limit", String(limit));
 const result = await apiRequest<{
 requests: MarketplaceRequest[];
 total: number;
 totalPages: number;
 }>(`/api/requests?${params.toString()}`, { auth: false });
 return {
 items: result.requests,
 total: result.total,
 totalPages: result.totalPages || 1,
 };
};

const loadMatchingRequests = async (query: GlobalSearchQuery) => {
 const groupItems = query.category ? categoryGroupItems(query.category) : null;
 const requests = await loadPages((page) =>
 loadRequestPage(groupItems ? { ...query, category: "" } : query, page, FETCH_LIMIT),
 );
 return groupItems
 ? requests.filter((request) => groupItems.includes(request.category))
 : requests;
};

const loadServicePage = async (query: GlobalSearchQuery, page: number, limit: number) => {
 const params = new URLSearchParams();
 if (query.q) params.set("q", query.q.slice(0, 120));
 if (query.minPrice) params.set("minPrice", query.minPrice);
 if (query.maxPrice) params.set("maxPrice", query.maxPrice);
 params.set("sort", query.sort === "price_asc" || query.sort === "price_desc" ? query.sort : "newest");
 params.set("page", String(page));
 params.set("limit", String(Math.min(limit, 24)));
 const result = await apiRequest<{ services: FreelanceServiceCard[]; total: number; totalPages: number }>(
 `/api/freelance/services?${params.toString()}`,
 { auth: false },
 );
 return { items: result.services, total: result.total, totalPages: result.totalPages || 1 };
};

const loadProjectPage = async (query: GlobalSearchQuery, page: number, limit: number) => {
 const params = new URLSearchParams();
 if (query.q) params.set("q", query.q.slice(0, 120));
 if (query.minPrice) params.set("minBudget", query.minPrice);
 if (query.maxPrice) params.set("maxBudget", query.maxPrice);
 params.set(
 "sort",
 query.sort === "price_asc" ? "budget_asc" : query.sort === "price_desc" ? "budget_desc" : "newest",
 );
 params.set("page", String(page));
 params.set("limit", String(Math.min(limit, 24)));
 const result = await apiRequest<{ projects: FreelanceProjectCard[]; total: number; totalPages: number }>(
 `/api/freelance/projects?${params.toString()}`,
 { auth: false },
 );
 return { items: result.projects, total: result.total, totalPages: result.totalPages || 1 };
};

const priceFilterActive = (query: GlobalSearchQuery) => Boolean(query.minPrice || query.maxPrice);

const withoutPricelessStores = (items: GlobalSearchItem[], query: GlobalSearchQuery) =>
 priceFilterActive(query) ? items.filter((item) => item.kind !== "store") : items;

const mergeAll = (
 catalog: GlobalSearchItem[],
 requests: MarketplaceRequest[],
 sort: SearchSortValue,
 freelance: GlobalSearchItem[] = [],
) => {
 const requestItems: GlobalSearchItem[] = requests.map((request) => ({
 kind: "request",
 request,
 }));
 const combined = [...catalog, ...requestItems, ...freelance];
 combined.sort((left, right) => {
 if (sort === "price_asc" || sort === "price_desc") {
 if (left.kind === "store" && right.kind !== "store") return 1;
 if (right.kind === "store" && left.kind !== "store") return -1;
 const difference = itemPrice(left, sort) - itemPrice(right, sort);
 return sort === "price_asc" ? difference : -difference;
 }
 if (sort === "views") {
 if (left.kind === "store" && right.kind !== "store") return 1;
 if (right.kind === "store" && left.kind !== "store") return -1;
 return itemViews(right) - itemViews(left);
 }
 return itemDate(right) - itemDate(left);
 });
 return combined;
};

export const loadGlobalSearch = async (
 query: GlobalSearchQuery,
): Promise<{ results: GlobalSearchItem[]; total: number; totalPages: number }> => {
 if (query.type === "services") {
 const page = await loadServicePage(query, query.page, query.limit);
 return {
 results: page.items.map((service) => ({ kind: "service" as const, service })),
 total: page.total,
 totalPages: Math.max(1, page.totalPages),
 };
 }

 if (query.type === "projects") {
 const page = await loadProjectPage(query, query.page, query.limit);
 return {
 results: page.items.map((project) => ({ kind: "project" as const, project })),
 total: page.total,
 totalPages: Math.max(1, page.totalPages),
 };
 }

 if (query.type === "requests") {
 const groupItems = query.category ? categoryGroupItems(query.category) : null;
 if (groupItems) {
 const requests = await loadMatchingRequests(query);
 const start = (query.page - 1) * query.limit;
 return {
 results: requests.slice(start, start + query.limit).map((request) => ({ kind: "request", request })),
 total: requests.length,
 totalPages: Math.max(1, Math.ceil(requests.length / query.limit)),
 };
 }
 const page = await loadRequestPage(query, query.page, query.limit);
 return {
 results: page.items.map((request) => ({ kind: "request", request })),
 total: page.total,
 totalPages: Math.max(1, page.totalPages),
 };
 }

 if (query.type === "ads" || query.type === "stores") {
 const endpoint = query.type === "stores" ? "/api/search/stores" : "/api/search/ads";
 const result = await loadSearchPage(endpoint, query, query.page, query.limit);
 const items: GlobalSearchItem[] =
 query.type === "stores"
 ? (result.stores ?? []).map((store) => ({ kind: "store" as const, store }))
 : (result.ads ?? []).map((ad) => ({ kind: "ad" as const, ad }));
 return {
 results: items,
 total: result.total,
 totalPages: Math.max(1, result.totalPages || Math.ceil(result.total / query.limit) || 1),
 };
 }

 const catalog = withoutPricelessStores(
 (
 await loadPages(async (page) => {
 const result = await loadSearchPage("/api/search", query, page, FETCH_LIMIT);
 const items =
 result.results ??
 [
 ...(result.ads ?? []).map((ad) => ({ kind: "ad" as const, ad })),
 ...(result.stores ?? []).map((store) => ({ kind: "store" as const, store })),
 ];
 return {
 items,
 total: result.total,
 totalPages: result.totalPages || Math.ceil(result.total / FETCH_LIMIT) || 1,
 };
 })
 ).map((item) => item),
 query,
 );

 const requests = await loadMatchingRequests(query);
 const freelance = query.category
 ? []
 : await Promise.all([
 loadServicePage(query, 1, 24),
 loadProjectPage(query, 1, 24),
 ]).then(([services, projects]) => [
 ...services.items.map((service) => ({ kind: "service" as const, service })),
 ...projects.items.map((project) => ({ kind: "project" as const, project })),
 ]);
 if (requests.length === 0 && freelance.length === 0) {
 const start = (query.page - 1) * query.limit;
 return {
 results: catalog.slice(start, start + query.limit),
 total: catalog.length,
 totalPages: Math.max(1, Math.ceil(catalog.length / query.limit)),
 };
 }

 const merged = mergeAll(catalog, requests, query.sort, freelance);
 const start = (query.page - 1) * query.limit;
 return {
 results: merged.slice(start, start + query.limit),
 total: merged.length,
 totalPages: Math.max(1, Math.ceil(merged.length / query.limit)),
 };
};

export const parseSearchType = (value: string | null): SearchContentType => {
 if (value === "ads" || value === "stores" || value === "requests" || value === "services" || value === "projects") {
 return value;
 }
 return "all";
};
