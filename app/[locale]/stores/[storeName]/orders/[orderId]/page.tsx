"use client";

import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import Button from "../../../../components/ui/Button";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
 StoreNotice,
 StorePanel,
 storeButtonClass,
 storeGhostButtonClass,
} from "../../../../components/main/store-dashboard/StoreDashUi";
import { apiRequest, ApiError } from "@/lib/api";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { formatStoreDate, formatStoreMoney } from "@/lib/store-dashboard";
import { useState } from "react";

const StoreOrderDetailsPage = () => {
 const t = useTranslations("StoreDashboard");
 const locale = useLocale();
 const params = useParams();
 const orderId = Number(Array.isArray(params?.orderId) ? params.orderId[0] : params?.orderId);
 const { orders, ordersLocked, loading, reload } = useStoreDashboard();
 const order = orders.find((item) => item.id === orderId);
 const [error, setError] = useState("");

 const updateStatus = (status: "CONFIRMED" | "FULFILLED" | "CANCELLED") => {
 setError("");
 void apiRequest(`/api/orders/${orderId}`, { method: "PATCH", body: { status } })
 .then(() => reload())
 .catch((reason: unknown) => {
 setError(reason instanceof ApiError ? reason.message : t("saveError"));
 });
 };

 if (loading) return <StoreLoading label={t("loading")} />;
 if (ordersLocked) return <StoreNotice title={t("businessRequiredTitle")} description={t("ordersLocked")} />;
 if (!order) return <StoreEmpty>{t("orderMissing")}</StoreEmpty>;

 const canUpdate = order.status !== "CANCELLED" && order.status !== "FULFILLED";

 return (
 <>
 <StoreDashHeader
 title={t("orderDetailsTitle", { id: order.id })}
 description={formatStoreDate(order.createdAt, locale)}
 />
 {error ? <StoreNotice title={t("saveError")} description={error} /> : null}
 <div className="grid gap-4 lg:grid-cols-2">
 <StorePanel title={t("customer")}>
 <p className="text-sm text-ink-secondary">{order.buyer?.username || "—"}</p>
 <p className="mt-2 text-sm text-subtle">{t("customerContactUnavailable")}</p>
 </StorePanel>
 <StorePanel title={t("paymentInfo")}>
 <p className="text-sm text-muted-ink">{t("paymentUnavailable")}</p>
 </StorePanel>
 <StorePanel title={t("shippingInfo")}>
 <p className="text-sm text-muted-ink">{t("shippingUnavailable")}</p>
 </StorePanel>
 <StorePanel title={t("status")}>
 <p className="text-sm text-ink">{t(`orderStatus.${order.status}`)}</p>
 <p className="mt-2 text-sm text-subtle">{t("statusHistoryUnavailable")}</p>
 {canUpdate ? (
 <div className="mt-4 flex flex-wrap gap-2">
 <Button type="button" className={storeButtonClass} onClick={() => updateStatus("CONFIRMED")}>{t("confirmOrder")}</Button>
 <Button type="button" className={storeGhostButtonClass} onClick={() => updateStatus("FULFILLED")}>{t("fulfillOrder")}</Button>
 <Button type="button" className="h-10 border border-red-500/30 bg-red-500/15 px-4 text-sm text-danger-fg" onClick={() => updateStatus("CANCELLED")}>{t("cancelOrder")}</Button>
 </div>
 ) : null}
 </StorePanel>
 </div>
 <StorePanel title={t("orderedProducts")}>
 <ul className="flex flex-col gap-2 text-sm">
 {order.items.map((item) => (
 <li key={`${order.id}-${item.productId}`} className="flex justify-between gap-3 border border-line-accent px-3 py-2">
 <span>{item.title} × {item.quantity}</span>
 <span>{formatStoreMoney(Number(item.unitPrice) * item.quantity)}</span>
 </li>
 ))}
 </ul>
 <p className="mt-4 text-end text-sm font-semibold">{t("total")}: {formatStoreMoney(order.total)}</p>
 </StorePanel>
 </>
 );
};

export default StoreOrderDetailsPage;
