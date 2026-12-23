"use client";

import { useTranslations } from "next-intl";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
 StoreNotice,
 StoreStat,
} from "../../../components/main/store-dashboard/StoreDashUi";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { formatStoreMoney } from "@/lib/store-dashboard";

const StoreSalesPage = () => {
 const t = useTranslations("StoreDashboard");
 const { analytics, analyticsLocked, orders, ordersLocked, loading } = useStoreDashboard();
 const fulfilled = orders.filter((order) => order.status === "FULFILLED" || order.status === "CONFIRMED");

 if (loading) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader title={t("salesTitle")} description={t("salesDescription")} />
 {analyticsLocked || ordersLocked ? (
 <StoreNotice title={t("businessRequiredTitle")} description={t("analyticsLocked")} />
 ) : (
 <>
 <div className="grid gap-3 sm:grid-cols-3">
 <StoreStat label={t("totalSales")} value={formatStoreMoney(analytics?.sales.revenue)} />
 <StoreStat label={t("fulfilledOrders")} value={String(analytics?.sales.fulfilledCount ?? fulfilled.length)} />
 <StoreStat label={t("pendingOrders")} value={String(analytics?.sales.pendingCount ?? 0)} />
 </div>
 {fulfilled.length === 0 ? (
 <StoreEmpty>{t("noSalesYet")}</StoreEmpty>
 ) : (
 <ul className="flex flex-col gap-2 text-sm">
 {fulfilled.map((order) => (
 <li key={order.id} className="flex justify-between border border-line-accent px-3 py-2">
 <span>#{order.id}</span>
 <span>{formatStoreMoney(order.total)}</span>
 </li>
 ))}
 </ul>
 )}
 </>
 )}
 </>
 );
};

export default StoreSalesPage;
