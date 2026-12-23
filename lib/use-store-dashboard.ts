"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest, ApiError } from "@/lib/api";
import { useStoreStore } from "@/store/store.store";
import type {
 StoreAnalytics,
 StoreEntitlements,
 StoreOrder,
 StoreProduct,
} from "@/lib/store-dashboard";

export const useStoreDashboard = () => {
 const currentStore = useStoreStore((state) => state.currentStore);
 const storeId = currentStore?.id ?? null;
 const [products, setProducts] = useState<StoreProduct[]>([]);
 const [orders, setOrders] = useState<StoreOrder[]>([]);
 const [entitlements, setEntitlements] = useState<StoreEntitlements | null>(null);
 const [analytics, setAnalytics] = useState<StoreAnalytics | null>(null);
 const [ordersLocked, setOrdersLocked] = useState(false);
 const [analyticsLocked, setAnalyticsLocked] = useState(false);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");

 const reload = useCallback(async () => {
 if (!storeId) return;
 setLoading(true);
 setError("");
 try {
 const [productResult, entitlementResult] = await Promise.all([
 apiRequest<{ products: StoreProduct[] }>(`/api/stores/${storeId}/products`),
 apiRequest<{ entitlements: StoreEntitlements }>("/api/entitlements"),
 ]);
 setProducts(productResult.products);
 setEntitlements(entitlementResult.entitlements);

 if (entitlementResult.entitlements.orders) {
 try {
 const orderResult = await apiRequest<{ orders: StoreOrder[] }>(
 `/api/stores/${storeId}/orders`,
 );
 setOrders(orderResult.orders);
 setOrdersLocked(false);
 } catch (reason: unknown) {
 setOrders([]);
 setOrdersLocked(reason instanceof ApiError && reason.status === 403);
 if (!(reason instanceof ApiError && reason.status === 403)) {
 setError(reason instanceof Error ? reason.message : "orders");
 }
 }
 } else {
 setOrders([]);
 setOrdersLocked(true);
 }

 if (entitlementResult.entitlements.salesReports) {
 try {
 const analyticsResult = await apiRequest<StoreAnalytics>("/api/analytics/store");
 setAnalytics(analyticsResult);
 setAnalyticsLocked(false);
 } catch (reason: unknown) {
 setAnalytics(null);
 setAnalyticsLocked(reason instanceof ApiError && reason.status === 403);
 }
 } else {
 setAnalytics(null);
 setAnalyticsLocked(true);
 }
 } catch (reason: unknown) {
 setError(reason instanceof Error ? reason.message : "load");
 } finally {
 setLoading(false);
 }
 }, [storeId]);

 useEffect(() => {
 void reload();
 }, [reload]);

 return {
 currentStore,
 storeId,
 products,
 orders,
 entitlements,
 analytics,
 ordersLocked,
 analyticsLocked,
 loading,
 error,
 reload,
 };
};
