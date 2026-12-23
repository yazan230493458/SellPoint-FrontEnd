"use client";

import React, { useEffect, useState } from "react";
import { apiRequest, ApiError } from "@/lib/api";
import Button from "@/app/[locale]/components/ui/Button";
import { LTR_VALUE_INPUT_CLASS } from "@/lib/input-direction";
import { useTranslations } from "next-intl";

type Product = {
 id: number;
 title: string;
 price: string;
 imageUrl: string;
 quantity: number;
 views: number;
};

type Entitlements = {
 inventory: boolean;
 orders: boolean;
 salesReports: boolean;
};

const StoreProductsPanel = ({ storeId }: { storeId: number }) => {
 const t = useTranslations("MyStore");
 const [products, setProducts] = useState<Product[]>([]);
 const [entitlements, setEntitlements] = useState<Entitlements | null>(null);
 const [title, setTitle] = useState("");
 const [price, setPrice] = useState("");
 const [imageUrl, setImageUrl] = useState("");
 const [quantity, setQuantity] = useState("0");
 const [error, setError] = useState("");
 const [orders, setOrders] = useState<Array<{ id: number; status: string; total: string }>>([]);
 const [sales, setSales] = useState<{ orderCount: number; revenue: string } | null>(null);
 const [productStats, setProductStats] = useState<Array<{ id: number; title: string; views: number; quantity: number }>>([]);

 const load = () => {
 void apiRequest<{ products: Product[] }>(`/api/stores/${storeId}/products`)
 .then((result) => setProducts(result.products))
 .catch(() => setProducts([]));
 void apiRequest<{ entitlements: Entitlements }>("/api/entitlements")
 .then((result) => {
 setEntitlements(result.entitlements);
 if (!result.entitlements.orders) return;
 void apiRequest<{ orders: Array<{ id: number; status: string; total: string }> }>(
 `/api/stores/${storeId}/orders`,
 )
 .then((ordersResult) => setOrders(ordersResult.orders))
 .catch(() => setOrders([]));
 void apiRequest<{
 sales: { orderCount: number; revenue: string };
 products: Array<{ id: number; title: string; views: number; quantity: number }>;
 }>("/api/analytics/store")
 .then((analytics) => {
 setSales(analytics.sales);
 setProductStats(analytics.products);
 })
 .catch(() => {
 setSales(null);
 setProductStats([]);
 });
 })
 .catch(() => setEntitlements(null));
 };

 useEffect(() => {
 load();
 }, [storeId]);

 useEffect(() => {
 if (!entitlements?.orders) return;
 void apiRequest<{ orders: Array<{ id: number; status: string; total: string }> }>(
 `/api/stores/${storeId}/orders`,
 )
 .then((result) => setOrders(result.orders))
 .catch(() => setOrders([]));
 void apiRequest<{
 sales: { orderCount: number; revenue: string };
 products: Array<{ id: number; title: string; views: number; quantity: number }>;
 }>("/api/analytics/store")
 .then((result) => {
 setSales(result.sales);
 setProductStats(result.products);
 })
 .catch(() => {
 setSales(null);
 setProductStats([]);
 });
 }, [entitlements, storeId]);

 const addProduct = () => {
 setError("");
 void apiRequest<{ product: Product }>(`/api/stores/${storeId}/products`, {
 method: "POST",
 body: {
 title: title.trim(),
 price: Number(price),
 imageUrl: imageUrl.trim(),
 ...(entitlements?.inventory ? { quantity: Number(quantity) || 0 } : {}),
 },
 })
 .then(() => {
 setTitle("");
 setPrice("");
 setImageUrl("");
 setQuantity("0");
 load();
 })
 .catch((reason: unknown) => {
 setError(reason instanceof ApiError ? reason.message : t("saveProductError"));
 });
 };

 return (
 <section className="w-full border border-line-accent bg-surface p-5">
 <h2 className="text-lg font-bold text-ink">{t("productsTitle")}</h2>
 <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
 <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("productTitle")} aria-label={t("productTitle")} className="h-11 border border-line-accent bg-canvas px-3 text-sm text-ink outline-none placeholder:text-subtle focus:border-violet-400/60 focus:ring-1 focus:ring-violet-500/40" />
 <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder={t("price")} aria-label={t("price")} dir="ltr" inputMode="decimal" className={`h-11 border border-line-accent bg-canvas px-3 text-sm text-ink outline-none placeholder:text-subtle focus:border-violet-400/60 focus:ring-1 focus:ring-violet-500/40 ${LTR_VALUE_INPUT_CLASS}`} />
 <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder={t("imageUrl")} aria-label={t("imageUrl")} className="h-11 border border-line-accent bg-canvas px-3 text-sm text-ink outline-none placeholder:text-subtle focus:border-violet-400/60 focus:ring-1 focus:ring-violet-500/40" />
 <input
 type="file"
 accept="image/*"
 aria-label={t("imageUrl")}
 onChange={(event) => {
 const file = event.target.files?.[0];
 if (!file) return;
 const reader = new FileReader();
 reader.onload = () => {
 if (typeof reader.result === "string") setImageUrl(reader.result);
 };
 reader.readAsDataURL(file);
 }}
 className="h-11 border border-line-accent bg-canvas px-3 text-sm text-ink"
 />
 {entitlements?.inventory ? (
 <input value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder={t("quantity")} aria-label={t("quantity")} dir="ltr" inputMode="numeric" className={`h-11 border border-line-accent bg-canvas px-3 text-sm text-ink outline-none placeholder:text-subtle focus:border-violet-400/60 focus:ring-1 focus:ring-violet-500/40 ${LTR_VALUE_INPUT_CLASS}`} />
 ) : null}
 </div>
 <Button type="button" onClick={addProduct} className="mt-3 h-10 bg-violet-600 px-4 text-sm font-semibold text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] hover:bg-violet-500">
 {t("addProduct")}
 </Button>
 {error ? <p className="mt-2 text-sm text-danger-fg">{error}</p> : null}
 <ul className="mt-4 flex flex-col gap-2">
 {products.map((product) => (
 <li key={product.id} className="flex flex-wrap items-center justify-between gap-2 border border-line-accent bg-canvas px-3 py-2.5 text-sm text-ink-secondary">
 <span>{product.title} · {product.price} SAR · {t("views")} {product.views}{entitlements?.inventory ? ` · ${t("qty")} ${product.quantity}` : ""}</span>
 <div className="flex gap-2">
 {entitlements?.inventory ? (
 <button
 type="button"
 className="text-xs font-semibold"
 onClick={() => {
 const next = window.prompt(t("quantity"), String(product.quantity));
 if (next == null) return;
 void apiRequest(`/api/products/${product.id}`, {
 method: "PATCH",
 body: { quantity: Number(next) },
 }).then(load);
 }}
 >
 {t("updateStock")}
 </button>
 ) : null}
 <button
 type="button"
 className="text-xs font-semibold"
 onClick={() => {
 const next = window.prompt(t("productTitle"), product.title);
 if (!next) return;
 void apiRequest(`/api/products/${product.id}`, {
 method: "PATCH",
 body: { title: next },
 }).then(load);
 }}
 >
 {t("editProduct")}
 </button>
 <button
 type="button"
 className="text-xs font-semibold text-danger-fg"
 onClick={() => {
 void apiRequest(`/api/products/${product.id}`, { method: "DELETE" }).then(load);
 }}
 >
 {t("deleteProduct")}
 </button>
 </div>
 </li>
 ))}
 </ul>
 {sales ? (
 <p className="mt-4 text-sm">{t("ordersRevenue", { count: sales.orderCount, revenue: sales.revenue })}</p>
 ) : null}
 {productStats.length > 0 ? (
 <ul className="mt-2 flex flex-col gap-1 text-sm">
 {productStats.map((product) => (
 <li key={product.id}>{product.title} · {t("views")} {product.views} · {t("stock")} {product.quantity}</li>
 ))}
 </ul>
 ) : null}
 {orders.length > 0 ? (
 <ul className="mt-2 flex flex-col gap-1 text-sm">
 {orders.map((order) => (
 <li key={order.id} className="flex flex-wrap items-center gap-2">
 <span>#{order.id} · {order.status} · {order.total} SAR</span>
 {order.status !== "CANCELLED" && order.status !== "FULFILLED" ? (
 <>
 <button type="button" className="text-xs font-semibold" onClick={() => {
 void apiRequest(`/api/orders/${order.id}`, { method: "PATCH", body: { status: "CONFIRMED" } }).then(load);
 }}>{t("confirmOrder")}</button>
 <button type="button" className="text-xs font-semibold" onClick={() => {
 void apiRequest(`/api/orders/${order.id}`, { method: "PATCH", body: { status: "FULFILLED" } }).then(load);
 }}>{t("fulfillOrder")}</button>
 <button type="button" className="text-xs font-semibold text-danger-fg" onClick={() => {
 void apiRequest(`/api/orders/${order.id}`, { method: "PATCH", body: { status: "CANCELLED" } }).then(load);
 }}>{t("cancelOrder")}</button>
 </>
 ) : null}
 </li>
 ))}
 </ul>
 ) : null}
 </section>
 );
};

export default StoreProductsPanel;
