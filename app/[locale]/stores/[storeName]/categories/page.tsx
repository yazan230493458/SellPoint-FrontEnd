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
import { useCatalogLabel } from "@/lib/use-catalog-label";
import { useStoreStore } from "@/store/store.store";
import { apiStoreToActive, type ApiStore } from "@/lib/stores";

const StoreCategoriesPage = () => {
 const t = useTranslations("StoreDashboard");
 const catalogLabel = useCatalogLabel();
 const currentStore = useStoreStore((state) => state.currentStore);
 const setCurrentStore = useStoreStore((state) => state.setCurrentStore);
 const [query, setQuery] = useState("");
 const [draft, setDraft] = useState("");
 const [editing, setEditing] = useState<string | null>(null);
 const [editValue, setEditValue] = useState("");
 const [error, setError] = useState("");
 const categories = currentStore?.step2?.categories ?? [];

 const visible = useMemo(
 () =>
 categories.filter((category) =>
 catalogLabel(category).toLowerCase().includes(query.trim().toLowerCase()),
 ),
 [catalogLabel, categories, query],
 );

 const saveCategories = (next: string[]) => {
 if (!currentStore) return;
 setError("");
 void apiRequest<{ store: ApiStore }>(`/api/stores/${currentStore.id}`, {
 method: "PATCH",
 body: { categories: next },
 })
 .then((result) => setCurrentStore(apiStoreToActive(result.store)))
 .catch((reason: unknown) => {
 setError(reason instanceof ApiError ? reason.message : t("saveError"));
 });
 };

 if (!currentStore) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader title={t("categoriesTitle")} description={t("categoriesDescription")} />
 <StoreNotice title={t("categoryLimitsTitle")} description={t("categoryLimits")} />
 {error ? <StoreNotice title={t("saveError")} description={error} /> : null}
 <div className="flex flex-col gap-3 sm:flex-row">
 <input className={storeFieldClass} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchCategories")} aria-label={t("searchCategories")} />
 <input className={storeFieldClass} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("newCategory")} aria-label={t("newCategory")} />
 <Button
 type="button"
 className={storeButtonClass}
 onClick={() => {
 const value = draft.trim();
 if (!value || categories.includes(value)) return;
 saveCategories([...categories, value]);
 setDraft("");
 }}
 >
 {t("addCategory")}
 </Button>
 </div>
 {visible.length === 0 ? (
 <StoreEmpty>{t("noCategories")}</StoreEmpty>
 ) : (
 <ul className="flex flex-col gap-2">
 {visible.map((category) => (
 <li key={category} className="flex flex-wrap items-center justify-between gap-3 border border-line-accent bg-canvas px-4 py-3">
 {editing === category ? (
 <input className={storeFieldClass} value={editValue} onChange={(e) => setEditValue(e.target.value)} aria-label={t("edit")} />
 ) : (
 <div>
 <p className="font-medium text-ink">{catalogLabel(category)}</p>
 <p className="text-xs text-subtle">{t("categoryMetaUnavailable")}</p>
 </div>
 )}
 <div className="flex gap-2">
 {editing === category ? (
 <Button
 type="button"
 className={storeButtonClass}
 onClick={() => {
 const value = editValue.trim();
 if (!value) return;
 saveCategories(categories.map((item) => (item === category ? value : item)));
 setEditing(null);
 }}
 >
 {t("save")}
 </Button>
 ) : (
 <button
 type="button"
 className="text-sm text-accent-fg"
 onClick={() => {
 setEditing(category);
 setEditValue(category);
 }}
 >
 {t("edit")}
 </button>
 )}
 <button
 type="button"
 className="text-sm text-danger-fg"
 onClick={() => {
 if (categories.length <= 1) {
 setError(t("lastCategory"));
 return;
 }
 saveCategories(categories.filter((item) => item !== category));
 }}
 >
 {t("delete")}
 </button>
 </div>
 </li>
 ))}
 </ul>
 )}
 </>
 );
};

export default StoreCategoriesPage;
