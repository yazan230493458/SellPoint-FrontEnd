"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
 StoreNotice,
 StorePanel,
 StoreStat,
} from "../../../components/main/store-dashboard/StoreDashUi";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { customersFromOrders, formatStoreMoney, ordersByDay } from "@/lib/store-dashboard";

const StoreAnalyticsPage = () => {
 const t = useTranslations("StoreDashboard");
 const { analytics, analyticsLocked, orders, ordersLocked, loading } = useStoreDashboard();
 const customers = useMemo(() => customersFromOrders(orders), [orders]);
 const trend = useMemo(() => ordersByDay(analytics?.orders ?? orders).slice(-14), [analytics, orders]);
 const maxRevenue = Math.max(1, ...trend.map((item) => item.revenue));
 const orderCount = analytics?.sales.orderCount ?? orders.length;
 const revenue = Number(analytics?.sales.revenue ?? 0);
 const fulfilledCount = analytics?.sales.fulfilledCount ?? 0;
 const average = fulfilledCount > 0 ? revenue / fulfilledCount : 0;

 if (loading) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader title={t("analyticsTitle")} description={t("analyticsDescription")} />
 {analyticsLocked ? <StoreNotice title={t("businessRequiredTitle")} description={t("analyticsLocked")} /> : null}
 {analyticsLocked ? null : (
 <>
 <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
 <StoreStat label={t("totalSales")} value={formatStoreMoney(analytics?.sales.revenue)} />
 <StoreStat label={t("totalOrders")} value={String(analytics?.sales.orderCount ?? 0)} />
 <StoreStat label={t("averageOrder")} value={formatStoreMoney(average)} />
 <StoreStat label={t("totalCustomers")} value={ordersLocked ? "—" : String(customers.length)} />
 </div>
 <StorePanel title={t("salesTrend")}>
 {trend.length === 0 ? (
 <StoreEmpty>{t("noOrders")}</StoreEmpty>
 ) : (
 <div className="flex h-40 items-end gap-2">
 {trend.map((item) => (
 <div key={item.date} className="flex min-w-0 flex-1 flex-col items-center gap-2">
 <div className="w-full bg-violet-600" style={{ height: `${Math.max(8, (item.revenue / maxRevenue) * 100)}%` }} />
 <span className="truncate text-[10px] text-subtle">{item.date.slice(5)}</span>
 </div>
 ))}
 </div>
 )}
 </StorePanel>
 <StorePanel title={t("productPerformance")}>
 {(analytics?.products.length ?? 0) === 0 ? (
 <StoreEmpty>{t("noProducts")}</StoreEmpty>
 ) : (
 <ul className="flex flex-col gap-2 text-sm">
 {analytics?.products.map((product) => (
 <li key={product.id} className="flex justify-between gap-3 border border-line-accent px-3 py-2">
 <span>{product.title}</span>
 <span className="text-muted-ink">{t("viewsCount", { count: product.views })}</span>
 </li>
 ))}
 </ul>
 )}
 </StorePanel>
 </>
 )}
 </>
 );
};

export default StoreAnalyticsPage;
