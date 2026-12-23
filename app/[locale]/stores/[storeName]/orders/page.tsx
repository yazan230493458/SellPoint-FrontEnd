"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import BaseLink from "../../../components/ui/BaseLink";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
 StoreNotice,
} from "../../../components/main/store-dashboard/StoreDashUi";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { formatStoreDate, formatStoreMoney } from "@/lib/store-dashboard";
import { storeDashboardHref } from "@/lib/stores";

const filters = ["all", "PENDING", "CONFIRMED", "FULFILLED", "CANCELLED"] as const;

const StoreOrdersPage = () => {
 const t = useTranslations("StoreDashboard");
 const locale = useLocale();
 const { currentStore, orders, ordersLocked, loading } = useStoreDashboard();
 const storeName = currentStore?.step1?.storeName?.trim() || "";
 const [filter, setFilter] = useState<(typeof filters)[number]>("all");
 const visible = useMemo(
 () => (filter === "all" ? orders : orders.filter((order) => order.status === filter)),
 [filter, orders],
 );

 if (loading) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader title={t("ordersTitle")} description={t("ordersDescription")} />
 {ordersLocked ? <StoreNotice title={t("businessRequiredTitle")} description={t("ordersLocked")} /> : null}
 <div className="flex flex-wrap gap-2">
 {filters.map((item) => (
 <button
 key={item}
 type="button"
 onClick={() => setFilter(item)}
 className={`h-10 px-3 text-sm ${filter === item ? "bg-violet-600 text-white" : "border border-line-accent bg-surface text-ink-secondary"}`}
 >
 {t(`orderFilter.${item}`)}
 </button>
 ))}
 </div>
 {ordersLocked ? null : visible.length === 0 ? (
 <StoreEmpty>{t("noOrders")}</StoreEmpty>
 ) : (
 <div className="overflow-x-auto border border-line-accent">
 <table className="w-full min-w-[760px] text-start text-sm">
 <thead className="bg-surface text-xs uppercase tracking-wide text-muted-ink">
 <tr>
 <th className="px-3 py-3">{t("orderNumber")}</th>
 <th className="px-3 py-3">{t("customer")}</th>
 <th className="px-3 py-3">{t("date")}</th>
 <th className="px-3 py-3">{t("products")}</th>
 <th className="px-3 py-3">{t("total")}</th>
 <th className="px-3 py-3">{t("paymentStatus")}</th>
 <th className="px-3 py-3">{t("status")}</th>
 </tr>
 </thead>
 <tbody>
 {visible.map((order) => (
 <tr key={order.id} className="border-t border-line-accent">
 <td className="px-3 py-3">
 <BaseLink href={storeDashboardHref(storeName, `orders/${order.id}`)} className="text-accent-fg">
 #{order.id}
 </BaseLink>
 </td>
 <td className="px-3 py-3">{order.buyer?.username || "—"}</td>
 <td className="px-3 py-3">{formatStoreDate(order.createdAt, locale)}</td>
 <td className="px-3 py-3">{order.items.map((item) => `${item.title} × ${item.quantity}`).join(", ")}</td>
 <td className="px-3 py-3">{formatStoreMoney(order.total)}</td>
 <td className="px-3 py-3 text-subtle">{t("paymentStatusUnavailable")}</td>
 <td className="px-3 py-3">{t(`orderStatus.${order.status}`)}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 )}
 </>
 );
};

export default StoreOrdersPage;
