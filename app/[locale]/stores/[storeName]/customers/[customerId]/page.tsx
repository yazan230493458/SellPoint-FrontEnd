"use client";

import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import BaseLink from "../../../../components/ui/BaseLink";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
 StoreNotice,
 StorePanel,
} from "../../../../components/main/store-dashboard/StoreDashUi";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { customersFromOrders, formatStoreDate, formatStoreMoney } from "@/lib/store-dashboard";
import { storeDashboardHref } from "@/lib/stores";

const StoreCustomerDetailsPage = () => {
 const t = useTranslations("StoreDashboard");
 const locale = useLocale();
 const params = useParams();
 const customerId = Number(Array.isArray(params?.customerId) ? params.customerId[0] : params?.customerId);
 const { currentStore, orders, ordersLocked, loading } = useStoreDashboard();
 const storeName = currentStore?.step1?.storeName?.trim() || "";
 const customer = customersFromOrders(orders).find((item) => item.id === customerId);
 const customerOrders = orders.filter((order) => order.buyer?.id === customerId);

 if (loading) return <StoreLoading label={t("loading")} />;
 if (ordersLocked) return <StoreNotice title={t("businessRequiredTitle")} description={t("ordersLocked")} />;
 if (!customer) return <StoreEmpty>{t("customerMissing")}</StoreEmpty>;

 return (
 <>
 <StoreDashHeader title={customer.username} description={t("customerDetailsDescription")} />
 <StoreNotice title={t("customerPrivacyTitle")} description={t("customerPrivacy")} />
 <div className="grid gap-4 sm:grid-cols-3">
 <StorePanel title={t("orders")}><p>{customer.orderCount}</p></StorePanel>
 <StorePanel title={t("totalSpent")}><p>{formatStoreMoney(customer.totalSpent)}</p></StorePanel>
 <StorePanel title={t("lastOrder")}><p>{formatStoreDate(customer.lastOrderAt, locale)}</p></StorePanel>
 </div>
 <StorePanel title={t("orderHistory")}>
 <ul className="flex flex-col gap-2 text-sm">
 {customerOrders.map((order) => (
 <li key={order.id} className="flex justify-between gap-3 border border-line-accent px-3 py-2">
 <BaseLink href={storeDashboardHref(storeName, `orders/${order.id}`)} className="text-accent-fg">
 #{order.id}
 </BaseLink>
 <span>{t(`orderStatus.${order.status}`)}</span>
 <span>{formatStoreMoney(order.total)}</span>
 </li>
 ))}
 </ul>
 </StorePanel>
 </>
 );
};

export default StoreCustomerDetailsPage;
