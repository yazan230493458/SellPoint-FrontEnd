"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import BaseLink from "../../../components/ui/BaseLink";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
 StoreNotice,
 storeFieldClass,
} from "../../../components/main/store-dashboard/StoreDashUi";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { customersFromOrders, formatStoreDate, formatStoreMoney } from "@/lib/store-dashboard";
import { storeDashboardHref } from "@/lib/stores";

const StoreCustomersPage = () => {
 const t = useTranslations("StoreDashboard");
 const locale = useLocale();
 const { currentStore, orders, ordersLocked, loading } = useStoreDashboard();
 const storeName = currentStore?.step1?.storeName?.trim() || "";
 const [query, setQuery] = useState("");
 const customers = useMemo(() => customersFromOrders(orders), [orders]);
 const visible = customers.filter((customer) =>
 customer.username.toLowerCase().includes(query.trim().toLowerCase()),
 );

 if (loading) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader title={t("customersTitle")} description={t("customersDescription")} />
 {ordersLocked ? <StoreNotice title={t("businessRequiredTitle")} description={t("ordersLocked")} /> : null}
 <StoreNotice title={t("customerPrivacyTitle")} description={t("customerPrivacy")} />
 <input className={storeFieldClass} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchCustomers")} aria-label={t("searchCustomers")} />
 {ordersLocked ? null : visible.length === 0 ? (
 <StoreEmpty>{t("noCustomers")}</StoreEmpty>
 ) : (
 <div className="overflow-x-auto border border-line-accent">
 <table className="w-full min-w-[640px] text-start text-sm">
 <thead className="bg-surface text-xs uppercase tracking-wide text-muted-ink">
 <tr>
 <th className="px-3 py-3">{t("customer")}</th>
 <th className="px-3 py-3">{t("orders")}</th>
 <th className="px-3 py-3">{t("totalSpent")}</th>
 <th className="px-3 py-3">{t("lastOrder")}</th>
 </tr>
 </thead>
 <tbody>
 {visible.map((customer) => (
 <tr key={customer.id} className="border-t border-line-accent">
 <td className="px-3 py-3">
 <BaseLink href={storeDashboardHref(storeName, `customers/${customer.id}`)} className="text-accent-fg">
 {customer.username}
 </BaseLink>
 </td>
 <td className="px-3 py-3">{customer.orderCount}</td>
 <td className="px-3 py-3">{formatStoreMoney(customer.totalSpent)}</td>
 <td className="px-3 py-3">{formatStoreDate(customer.lastOrderAt, locale)}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 )}
 </>
 );
};

export default StoreCustomersPage;
