"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import BaseLink from "../../../components/ui/BaseLink";
import Button from "../../../components/ui/Button";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
 StoreNotice,
 storeButtonClass,
 storeFieldClass,
 storeGhostButtonClass,
} from "../../../components/main/store-dashboard/StoreDashUi";
import { apiRequest } from "@/lib/api";
import { assetUrl } from "@/lib/api";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { formatStoreDate, formatStoreMoney } from "@/lib/store-dashboard";
import { storeDashboardHref } from "@/lib/stores";

const StoreProductsPage = () => {
 const t = useTranslations("StoreDashboard");
 const locale = useLocale();
 const { currentStore, products, loading, reload } = useStoreDashboard();
 const storeName = currentStore?.step1?.storeName?.trim() || "";
 const [query, setQuery] = useState("");
 const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
 const [sort, setSort] = useState<"newest" | "price" | "stock">("newest");
 const [selected, setSelected] = useState<number[]>([]);

 const visible = useMemo(() => {
 const filtered = products.filter((product) => {
 const matchesQuery = product.title.toLowerCase().includes(query.trim().toLowerCase());
 const matchesStatus =
 status === "all" ||
 (status === "active" ? product.isActive : !product.isActive);
 return matchesQuery && matchesStatus;
 });
 return filtered.sort((a, b) => {
 if (sort === "price") return Number(b.price) - Number(a.price);
 if (sort === "stock") return b.quantity - a.quantity;
 return (b.updatedAt || "").localeCompare(a.updatedAt || "");
 });
 }, [products, query, sort, status]);

 const remove = (id: number) => {
 void apiRequest(`/api/products/${id}`, { method: "DELETE" }).then(() => reload());
 };

 if (loading) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader
 title={t("productsTitle")}
 description={t("productsDescription")}
 actions={
 <BaseLink href={storeDashboardHref(storeName, "products/new")} className={storeButtonClass}>
 {t("addProduct")}
 </BaseLink>
 }
 />
 <StoreNotice title={t("unsupportedProductFieldsTitle")} description={t("unsupportedProductActions")} />
 <div className="grid gap-3 md:grid-cols-3">
 <input className={storeFieldClass} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchProducts")} aria-label={t("searchProducts")} />
 <select className={storeFieldClass} value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label={t("filterStatus")}>
 <option value="all">{t("filterAll")}</option>
 <option value="active">{t("statusActive")}</option>
 <option value="inactive">{t("statusInactive")}</option>
 </select>
 <select className={storeFieldClass} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label={t("sortProducts")}>
 <option value="newest">{t("sortNewest")}</option>
 <option value="price">{t("sortPrice")}</option>
 <option value="stock">{t("sortStock")}</option>
 </select>
 </div>
 {selected.length > 0 ? (
 <div className="flex flex-wrap gap-2">
 <Button
 type="button"
 className={storeGhostButtonClass}
 onClick={() => {
 void Promise.all(selected.map((id) => apiRequest(`/api/products/${id}`, { method: "DELETE" }))).then(() => {
 setSelected([]);
 void reload();
 });
 }}
 >
 {t("deleteSelected")}
 </Button>
 </div>
 ) : null}
 {visible.length === 0 ? (
 <StoreEmpty>{t("noProducts")}</StoreEmpty>
 ) : (
 <div className="overflow-x-auto border border-line-accent">
 <table className="w-full min-w-[720px] text-start text-sm">
 <thead className="bg-surface text-xs uppercase tracking-wide text-muted-ink">
 <tr>
 <th className="px-3 py-3"><span className="sr-only">{t("select")}</span></th>
 <th className="px-3 py-3">{t("product")}</th>
 <th className="px-3 py-3">{t("price")}</th>
 <th className="px-3 py-3">{t("category")}</th>
 <th className="px-3 py-3">{t("stock")}</th>
 <th className="px-3 py-3">{t("status")}</th>
 <th className="px-3 py-3">{t("updated")}</th>
 <th className="px-3 py-3">{t("actions")}</th>
 </tr>
 </thead>
 <tbody>
 {visible.map((product) => (
 <tr key={product.id} className="border-t border-line-accent">
 <td className="px-3 py-3">
 <input
 type="checkbox"
 checked={selected.includes(product.id)}
 aria-label={product.title}
 onChange={(event) => {
 setSelected((current) =>
 event.target.checked
 ? [...current, product.id]
 : current.filter((id) => id !== product.id),
 );
 }}
 />
 </td>
 <td className="px-3 py-3">
 <div className="flex items-center gap-3">
 <div className="size-12 overflow-hidden border border-line-accent bg-surface">
 {product.imageUrl ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img src={assetUrl(product.imageUrl)} alt="" className="size-full object-cover" />
 ) : null}
 </div>
 <div>
 <p className="font-medium text-ink">{product.title}</p>
 <p className="text-xs text-subtle">{t("skuUnavailable")}</p>
 </div>
 </div>
 </td>
 <td className="px-3 py-3">{formatStoreMoney(product.price)}</td>
 <td className="px-3 py-3 text-subtle">{t("productCategoryUnavailable")}</td>
 <td className="px-3 py-3">{product.quantity}</td>
 <td className="px-3 py-3">{product.isActive ? t("statusActive") : t("statusInactive")}</td>
 <td className="px-3 py-3">{formatStoreDate(product.updatedAt, locale)}</td>
 <td className="px-3 py-3">
 <div className="flex gap-2">
 <BaseLink href={storeDashboardHref(storeName, `products/${product.id}`)} className="text-accent-fg hover:text-accent-fg">
 {t("edit")}
 </BaseLink>
 <Button
 type="button"
 className="text-ink"
 onClick={() => {
 void apiRequest(`/api/products/${product.id}`, {
 method: "PATCH",
 body: { isActive: !product.isActive },
 }).then(() => reload());
 }}
 >
 {product.isActive ? t("hideProduct") : t("showProduct")}
 </Button>
 <Button type="button" className="text-danger-fg" onClick={() => remove(product.id)}>
 {t("delete")}
 </Button>
 </div>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 )}
 </>
 );
};

export default StoreProductsPage;
