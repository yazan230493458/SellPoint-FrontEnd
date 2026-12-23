"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import Button from "../../../components/ui/Button";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
 StoreNotice,
 storeButtonClass,
 storeFieldClass,
} from "../../../components/main/store-dashboard/StoreDashUi";
import { apiRequest, ApiError } from "@/lib/api";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { LOW_STOCK_THRESHOLD } from "@/lib/store-dashboard";

const StoreInventoryPage = () => {
 const t = useTranslations("StoreDashboard");
 const { products, entitlements, loading, reload } = useStoreDashboard();
 const [query, setQuery] = useState("");
 const [drafts, setDrafts] = useState<Record<number, string>>({});
 const [error, setError] = useState("");
 const visible = useMemo(
 () => products.filter((product) => product.title.toLowerCase().includes(query.trim().toLowerCase())),
 [products, query],
 );

 const saveStock = (id: number) => {
 const quantity = Number(drafts[id]);
 if (!Number.isInteger(quantity) || quantity < 0) {
 setError(t("invalidQuantity"));
 return;
 }
 setError("");
 void apiRequest(`/api/products/${id}`, { method: "PATCH", body: { quantity } })
 .then(() => reload())
 .catch((reason: unknown) => {
 setError(reason instanceof ApiError ? reason.message : t("saveError"));
 });
 };

 if (loading) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader title={t("inventoryTitle")} description={t("inventoryDescription")} />
 {!entitlements?.inventory ? (
 <StoreNotice title={t("businessRequiredTitle")} description={t("inventoryLocked")} />
 ) : null}
 <StoreNotice title={t("inventoryHistoryTitle")} description={t("inventoryHistoryUnavailable")} />
 {error ? <StoreNotice title={t("saveError")} description={error} /> : null}
 <input className={storeFieldClass} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchProducts")} aria-label={t("searchProducts")} />
 {visible.length === 0 ? (
 <StoreEmpty>{t("noProducts")}</StoreEmpty>
 ) : (
 <ul className="flex flex-col gap-2">
 {visible.map((product) => {
 const out = product.quantity <= 0;
 const low = product.quantity > 0 && product.quantity <= LOW_STOCK_THRESHOLD;
 return (
 <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 border border-line-accent bg-canvas px-4 py-3">
 <div>
 <p className="font-medium text-ink">{product.title}</p>
 <p className={`text-xs ${out ? "text-danger-fg" : low ? "text-warning-fg" : "text-subtle"}`}>
 {out ? t("outOfStock") : low ? t("lowStockLabel") : t("inStock")} · {product.quantity}
 </p>
 </div>
 {entitlements?.inventory ? (
 <div className="flex gap-2">
 <input
 className={`${storeFieldClass} w-28`}
 dir="ltr"
 inputMode="numeric"
 value={drafts[product.id] ?? String(product.quantity)}
 onChange={(e) => setDrafts((current) => ({ ...current, [product.id]: e.target.value }))}
 aria-label={t("quantity")}
 />
 <Button type="button" className={storeButtonClass} onClick={() => saveStock(product.id)}>
 {t("updateStock")}
 </Button>
 </div>
 ) : null}
 </li>
 );
 })}
 </ul>
 )}
 </>
 );
};

export default StoreInventoryPage;
