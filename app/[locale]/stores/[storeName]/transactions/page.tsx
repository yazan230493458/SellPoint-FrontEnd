"use client";

import { useLocale, useTranslations } from "next-intl";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
 StoreNotice,
} from "../../../components/main/store-dashboard/StoreDashUi";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { formatStoreDate, formatStoreMoney } from "@/lib/store-dashboard";

const StoreTransactionsPage = () => {
 const t = useTranslations("StoreDashboard");
 const locale = useLocale();
 const { orders, ordersLocked, loading } = useStoreDashboard();

 if (loading) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader title={t("transactionsTitle")} description={t("transactionsDescription")} />
 {ordersLocked ? <StoreNotice title={t("businessRequiredTitle")} description={t("ordersLocked")} /> : null}
 <StoreNotice title={t("paymentLedgerTitle")} description={t("paymentLedgerUnavailable")} />
 {ordersLocked ? null : orders.length === 0 ? (
 <StoreEmpty>{t("noOrders")}</StoreEmpty>
 ) : (
 <div className="overflow-x-auto border border-line-accent">
 <table className="w-full min-w-[560px] text-start text-sm">
 <thead className="bg-surface text-xs uppercase tracking-wide text-muted-ink">
 <tr>
 <th className="px-3 py-3">{t("orderNumber")}</th>
 <th className="px-3 py-3">{t("date")}</th>
 <th className="px-3 py-3">{t("status")}</th>
 <th className="px-3 py-3">{t("total")}</th>
 </tr>
 </thead>
 <tbody>
 {orders.map((order) => (
 <tr key={order.id} className="border-t border-line-accent">
 <td className="px-3 py-3">#{order.id}</td>
 <td className="px-3 py-3">{formatStoreDate(order.createdAt, locale)}</td>
 <td className="px-3 py-3">{t(`orderStatus.${order.status}`)}</td>
 <td className="px-3 py-3">{formatStoreMoney(order.total)}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 )}
 </>
 );
};

export default StoreTransactionsPage;
