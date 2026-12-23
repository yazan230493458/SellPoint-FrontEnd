"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import BaseLink from "../../components/ui/BaseLink";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
 StoreNotice,
 StorePanel,
 StoreStat,
 storeButtonClass,
 storeGhostButtonClass,
} from "../../components/main/store-dashboard/StoreDashUi";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import {
 confirmedSalesRevenue,
 customersFromOrders,
 formatStoreDate,
 formatStoreMoney,
 LOW_STOCK_THRESHOLD,
 ordersByDay,
 soldQuantities,
} from "@/lib/store-dashboard";
import { storeDashboardHref } from "@/lib/stores";

const StoreOverviewPage = () => {
 const t = useTranslations("StoreDashboard");
 const locale = useLocale();
 const {
 currentStore,
 products,
 orders,
 ordersLocked,
 analytics,
 analyticsLocked,
 loading,
 error,
 } = useStoreDashboard();
 const storeName = currentStore?.step1?.storeName?.trim() || "";
 const customers = useMemo(() => customersFromOrders(orders), [orders]);
 const trend = useMemo(() => ordersByDay(orders).slice(-7), [orders]);
 const bestSellers = useMemo(() => soldQuantities(orders).slice(0, 5), [orders]);
 const lowStock = products.filter(
 (product) => product.quantity > 0 && product.quantity <= LOW_STOCK_THRESHOLD,
 );
 const activeProducts = products.filter((product) => product.isActive).length;
 const pendingOrders = orders.filter((order) => order.status === "PENDING").length;
 const revenue = analytics?.sales.revenue ?? confirmedSalesRevenue(orders);
 const maxOrders = Math.max(1, ...trend.map((item) => item.orders));
 const maxRevenue = Math.max(1, ...trend.map((item) => item.revenue));
 const totalViews = products.reduce((sum, product) => sum + (product.views || 0), 0);

 if (loading) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader
 title={t("overviewTitle")}
 description={t("overviewDescription")}
 actions={
 <>
 <BaseLink href={storeDashboardHref(storeName, "products/new")} className={storeButtonClass}>
 {t("addProduct")}
 </BaseLink>
 <BaseLink href={storeDashboardHref(storeName, "orders")} className={storeGhostButtonClass}>
 {t("viewOrders")}
 </BaseLink>
 </>
 }
 />
 {error ? <StoreNotice title={t("loadError")} description={error} /> : null}
 {ordersLocked || analyticsLocked ? (
 <StoreNotice title={t("businessRequiredTitle")} description={t("businessRequiredDescription")} />
 ) : null}

 <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
 <StoreStat label={t("totalOrders")} value={ordersLocked ? "—" : String(orders.length)} />
 <StoreStat label={t("totalSales")} value={ordersLocked ? "—" : formatStoreMoney(revenue)} />
 <StoreStat label={t("totalProducts")} value={String(products.length)} />
 <StoreStat label={t("activeProducts")} value={String(activeProducts)} />
 <StoreStat label={t("pendingOrders")} value={ordersLocked ? "—" : String(pendingOrders)} />
 <StoreStat label={t("totalCustomers")} value={ordersLocked ? "—" : String(customers.length)} />
 </div>

 <div className="grid gap-4 lg:grid-cols-3">
 <StorePanel title={t("ordersOverTime")}>
 {ordersLocked ? (
 <StoreEmpty>{t("ordersLocked")}</StoreEmpty>
 ) : trend.length === 0 ? (
 <StoreEmpty>{t("noOrders")}</StoreEmpty>
 ) : (
 <div className="flex h-40 items-end gap-2">
 {trend.map((item) => (
 <div key={item.date} className="flex min-w-0 flex-1 flex-col items-center gap-2">
 <div
 className="w-full bg-violet-600"
 style={{ height: `${Math.max(8, (item.orders / maxOrders) * 100)}%` }}
 title={`${item.date}: ${item.orders}`}
 />
 <span className="truncate text-[10px] text-subtle">{item.date.slice(5)}</span>
 </div>
 ))}
 </div>
 )}
 </StorePanel>
 <StorePanel title={t("revenueOverview")}>
 {ordersLocked ? (
 <StoreEmpty>{t("ordersLocked")}</StoreEmpty>
 ) : trend.length === 0 ? (
 <StoreEmpty>{t("noOrders")}</StoreEmpty>
 ) : (
 <div className="flex h-40 items-end gap-2">
 {trend.map((item) => (
 <div key={`revenue-${item.date}`} className="flex min-w-0 flex-1 flex-col items-center gap-2">
 <div
 className="w-full bg-fuchsia-600"
 style={{ height: `${Math.max(8, (item.revenue / maxRevenue) * 100)}%` }}
 title={`${item.date}: ${formatStoreMoney(item.revenue)}`}
 />
 <span className="truncate text-[10px] text-subtle">{item.date.slice(5)}</span>
 </div>
 ))}
 </div>
 )}
 </StorePanel>
 <StorePanel title={t("recentOrders")}>
 {ordersLocked ? (
 <StoreEmpty>{t("ordersLocked")}</StoreEmpty>
 ) : orders.length === 0 ? (
 <StoreEmpty>{t("noOrders")}</StoreEmpty>
 ) : (
 <ul className="flex flex-col gap-2">
 {orders.slice(0, 5).map((order) => (
 <li key={order.id} className="flex items-center justify-between gap-3 border border-line-accent px-3 py-2 text-sm">
 <BaseLink href={storeDashboardHref(storeName, `orders/${order.id}`)} className="font-medium text-ink hover:text-accent-fg">
 #{order.id}
 </BaseLink>
 <span className="text-muted-ink">{order.buyer?.username || "—"}</span>
 <span>{formatStoreMoney(order.total)}</span>
 </li>
 ))}
 </ul>
 )}
 </StorePanel>
 </div>

 <div className="grid gap-4 lg:grid-cols-2">
 <StorePanel title={t("bestSellers")}>
 {ordersLocked ? (
 <StoreEmpty>{t("ordersLocked")}</StoreEmpty>
 ) : bestSellers.length === 0 ? (
 <StoreEmpty>{t("noSalesYet")}</StoreEmpty>
 ) : (
 <ul className="flex flex-col gap-2 text-sm">
 {bestSellers.map((item) => (
 <li key={item.productId} className="flex justify-between gap-3 border border-line-accent px-3 py-2">
 <span>{item.title}</span>
 <span className="text-muted-ink">{t("soldCount", { count: item.quantity })}</span>
 </li>
 ))}
 </ul>
 )}
 </StorePanel>
 <StorePanel title={t("lowStock")}>
 {lowStock.length === 0 ? (
 <StoreEmpty>{t("noLowStock")}</StoreEmpty>
 ) : (
 <ul className="flex flex-col gap-2 text-sm">
 {lowStock.map((product) => (
 <li key={product.id} className="flex justify-between gap-3 border border-line-accent px-3 py-2">
 <span>{product.title}</span>
 <span className="text-warning-fg">{product.quantity}</span>
 </li>
 ))}
 </ul>
 )}
 </StorePanel>
 </div>

 <StorePanel title={t("performanceSummary")}>
 <ul className="grid gap-2 text-sm sm:grid-cols-3">
 <li className="border border-line-accent px-3 py-2">
 {t("activeProducts")}: {activeProducts}
 </li>
 <li className="border border-line-accent px-3 py-2">
 {t("lowStock")}: {lowStock.length}
 </li>
 <li className="border border-line-accent px-3 py-2">
 {t("viewsCount", { count: totalViews })}
 </li>
 </ul>
 </StorePanel>

 <StorePanel title={t("recentActivity")}>
 {ordersLocked || orders.length === 0 ? (
 <StoreEmpty>{ordersLocked ? t("ordersLocked") : t("noOrders")}</StoreEmpty>
 ) : (
 <ul className="flex flex-col gap-2 text-sm text-ink-secondary">
 {orders.slice(0, 6).map((order) => (
 <li key={order.id}>
 {t("activityOrder", {
 id: order.id,
 status: order.status,
 date: formatStoreDate(order.createdAt, locale),
 })}
 </li>
 ))}
 </ul>
 )}
 </StorePanel>
 </>
 );
};

export default StoreOverviewPage;
