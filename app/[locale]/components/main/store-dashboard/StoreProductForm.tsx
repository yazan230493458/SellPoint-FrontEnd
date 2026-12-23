"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/app/[locale]/components/ui/Button";
import { apiRequest, ApiError } from "@/lib/api";
import { LTR_VALUE_INPUT_CLASS } from "@/lib/input-direction";
import type { StoreProduct } from "@/lib/store-dashboard";
import {
 StoreNotice,
 storeButtonClass,
 storeFieldClass,
} from "./StoreDashUi";

type StoreProductFormProps = {
 storeId: number;
 inventoryEnabled: boolean;
 product?: StoreProduct;
 onSaved: () => void;
};

const StoreProductForm = ({
 storeId,
 inventoryEnabled,
 product,
 onSaved,
}: StoreProductFormProps) => {
 const t = useTranslations("StoreDashboard");
 const [title, setTitle] = useState(product?.title ?? "");
 const [description, setDescription] = useState(product?.description ?? "");
 const [price, setPrice] = useState(product?.price ?? "");
 const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
 const [quantity, setQuantity] = useState(String(product?.quantity ?? 0));
 const [error, setError] = useState("");
 const [saving, setSaving] = useState(false);

 const save = () => {
 setSaving(true);
 setError("");
 const body = {
 title: title.trim(),
 description: description.trim(),
 price: Number(price),
 imageUrl: imageUrl.trim(),
 ...(inventoryEnabled ? { quantity: Number(quantity) || 0 } : {}),
 };
 const request = product
 ? apiRequest(`/api/products/${product.id}`, { method: "PATCH", body })
 : apiRequest(`/api/stores/${storeId}/products`, { method: "POST", body });
 void request
 .then(() => onSaved())
 .catch((reason: unknown) => {
 setError(reason instanceof ApiError ? reason.message : t("saveError"));
 })
 .finally(() => setSaving(false));
 };

 return (
 <form
 className="flex flex-col gap-4 border border-line-accent bg-canvas p-5"
 onSubmit={(event) => {
 event.preventDefault();
 save();
 }}
 >
 <label className="flex flex-col gap-1.5 text-sm">
 {t("productTitle")}
 <input className={storeFieldClass} value={title} onChange={(e) => setTitle(e.target.value)} required minLength={2} />
 </label>
 <label className="flex flex-col gap-1.5 text-sm">
 {t("productDescription")}
 <textarea
 className="min-h-28 w-full border border-line-accent bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-violet-400/60"
 value={description}
 onChange={(e) => setDescription(e.target.value)}
 />
 </label>
 <div className="grid gap-4 sm:grid-cols-2">
 <label className="flex flex-col gap-1.5 text-sm">
 {t("price")}
 <input className={`${storeFieldClass} ${LTR_VALUE_INPUT_CLASS}`} dir="ltr" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} required />
 </label>
 {inventoryEnabled ? (
 <label className="flex flex-col gap-1.5 text-sm">
 {t("quantity")}
 <input className={`${storeFieldClass} ${LTR_VALUE_INPUT_CLASS}`} dir="ltr" inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
 </label>
 ) : null}
 </div>
 <label className="flex flex-col gap-1.5 text-sm">
 {t("imageUrl")}
 <input className={storeFieldClass} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
 </label>
 <input
 type="file"
 accept="image/*"
 aria-label={t("imageUrl")}
 className={storeFieldClass}
 onChange={(event) => {
 const file = event.target.files?.[0];
 if (!file) return;
 const reader = new FileReader();
 reader.onload = () => {
 if (typeof reader.result === "string") setImageUrl(reader.result);
 };
 reader.readAsDataURL(file);
 }}
 />
 <StoreNotice title={t("unsupportedProductFieldsTitle")} description={t("unsupportedProductFields")} />
 {error ? <p className="text-sm text-danger-fg">{error}</p> : null}
 <Button type="submit" className={storeButtonClass} disabled={saving}>
 {product ? t("saveProduct") : t("addProduct")}
 </Button>
 </form>
 );
};

export default StoreProductForm;
