"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import FreelanceShell from "../../components/freelance/FreelanceShell";
import ServiceCard from "../../components/freelance/ServiceCard";
import BaseButton from "../../components/ui/BaseButton";
import BaseLink from "../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { categoryName, freelanceInputClass, type FreelanceCategory, type FreelanceServiceCard } from "@/lib/freelance";

const ServicesPage = () => {
 const t = useTranslations("Freelance");
 const locale = useLocale();
 const [q, setQ] = useState("");
 const [categoryId, setCategoryId] = useState("");
 const [sort, setSort] = useState("newest");
 const [maxDelivery, setMaxDelivery] = useState("");
 const [minRating, setMinRating] = useState("");
 const [minPrice, setMinPrice] = useState("");
 const [maxPrice, setMaxPrice] = useState("");
 const [page, setPage] = useState(1);
 const [categories, setCategories] = useState<FreelanceCategory[]>([]);
 const [services, setServices] = useState<FreelanceServiceCard[]>([]);
 const [totalPages, setTotalPages] = useState(1);
 const [loadedKey, setLoadedKey] = useState("");
 const [error, setError] = useState("");
 const requestKey = `${q}|${categoryId}|${sort}|${maxDelivery}|${minRating}|${minPrice}|${maxPrice}|${page}`;
 const loading = loadedKey !== requestKey;

 useEffect(() => {
 void apiRequest<{ categories: FreelanceCategory[] }>("/api/freelance/categories")
 .then((result) => setCategories(result.categories))
 .catch(() => undefined);
 }, []);

 useEffect(() => {
 const params = new URLSearchParams({ page: String(page), limit: "12", sort });
 if (q.trim()) params.set("q", q.trim());
 if (categoryId) params.set("categoryId", categoryId);
 if (maxDelivery) params.set("maxDelivery", maxDelivery);
 if (minRating) params.set("minRating", minRating);
 if (minPrice) params.set("minPrice", minPrice);
 if (maxPrice) params.set("maxPrice", maxPrice);
 void apiRequest<{ services: FreelanceServiceCard[]; totalPages: number }>(`/api/freelance/services?${params}`)
 .then((result) => {
 setServices(result.services);
 setTotalPages(result.totalPages || 1);
 setError("");
 setLoadedKey(requestKey);
 })
 .catch(() => {
 setError(t("loadFailed"));
 setLoadedKey(requestKey);
 });
 }, [q, categoryId, sort, maxDelivery, minRating, minPrice, maxPrice, page, requestKey, t]);

 return (
 <FreelanceShell title={t("services")} subtitle={t("servicesSubtitle")}>
 <div className="flex justify-end">
 <BaseLink href="/freelance/services/new" className="border border-violet-500 bg-violet-600 px-4 py-2 text-sm text-white">{t("createService")}</BaseLink>
 </div>
 <div className="grid gap-3 border border-line bg-surface p-4 md:grid-cols-4">
 <input className={freelanceInputClass} value={q} onChange={(event) => { setPage(1); setQ(event.target.value); }} placeholder={t("search")} aria-label={t("search")} />
 <select className={freelanceInputClass} value={categoryId} onChange={(event) => { setPage(1); setCategoryId(event.target.value); }} aria-label={t("category")}>
 <option value="">{t("allCategories")}</option>
 {categories.flatMap((category) => [category, ...(category.children ?? [])]).map((category) => <option key={category.id} value={category.id}>{categoryName(category, locale)}</option>)}
 </select>
 <input className={freelanceInputClass} value={maxDelivery} onChange={(event) => { setPage(1); setMaxDelivery(event.target.value); }} placeholder={t("maxDelivery")} aria-label={t("maxDelivery")} />
 <input className={freelanceInputClass} value={minRating} onChange={(event) => { setPage(1); setMinRating(event.target.value); }} placeholder={t("minRating")} aria-label={t("minRating")} />
 <input className={freelanceInputClass} value={minPrice} onChange={(event) => { setPage(1); setMinPrice(event.target.value); }} placeholder={t("minPrice")} aria-label={t("minPrice")} />
 <input className={freelanceInputClass} value={maxPrice} onChange={(event) => { setPage(1); setMaxPrice(event.target.value); }} placeholder={t("maxPrice")} aria-label={t("maxPrice")} />
 <select className={freelanceInputClass} value={sort} onChange={(event) => setSort(event.target.value)} aria-label={t("sort")}>
 <option value="newest">{t("sortNewest")}</option>
 <option value="price_asc">{t("sortPriceAsc")}</option>
 <option value="price_desc">{t("sortPriceDesc")}</option>
 <option value="rating">{t("sortRating")}</option>
 <option value="delivery">{t("sortDelivery")}</option>
 </select>
 </div>
 {loading ? <div className="h-40 animate-pulse border border-line bg-raised" /> : null}
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 {!loading && services.length === 0 ? <p className="border border-line bg-surface p-6 text-sm">{t("emptyServices")}</p> : null}
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
 {services.map((service) => <ServiceCard key={service.id} service={service} />)}
 </div>
 <div className="flex gap-2">
 <BaseButton disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>{t("previous")}</BaseButton>
 <BaseButton disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>{t("next")}</BaseButton>
 </div>
 </FreelanceShell>
 );
};

export default ServicesPage;
