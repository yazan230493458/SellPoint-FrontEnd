"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../components/freelance/FreelanceShell";
import BaseLink from "../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { formatMoney } from "@/lib/format-price";
import { freelanceStatusKey } from "@/lib/freelance";

type Order = { id: number; title: string; status: string; amount: string; currency: string; role: string };

const OrdersPage = () => {
 const t = useTranslations("Freelance");
 const [orders, setOrders] = useState<Order[]>([]);
 const [error, setError] = useState("");
 const [loaded, setLoaded] = useState(false);

 useEffect(() => {
 void apiRequest<{ orders: Order[] }>("/api/freelance/orders")
 .then((result) => {
 setOrders(result.orders);
 setError("");
 setLoaded(true);
 })
 .catch(() => {
 setError(t("loadFailed"));
 setLoaded(true);
 });
 }, [t]);

 return (
 <FreelanceShell requireAuth returnPath="/freelance/orders" title={t("orders")} subtitle={t("ordersSubtitle")}>
 {!loaded ? <div className="h-32 animate-pulse bg-raised" /> : null}
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 {loaded && orders.length === 0 && !error ? <p className="border border-line bg-surface p-6 text-sm">{t("emptyOrders")}</p> : null}
 <div className="grid gap-3">
 {orders.map((order) => (
 <BaseLink key={order.id} href={`/freelance/orders/${order.id}`} className="flex items-center justify-between border border-line bg-surface p-4">
 <span>{order.title}</span>
 <span className="text-sm">{order.role === "buyer" ? t("roleBuyer") : t("roleSeller")} · {freelanceStatusKey(order.status) ? t(freelanceStatusKey(order.status)) : order.status} · {formatMoney(order.amount, order.currency)}</span>
 </BaseLink>
 ))}
 </div>
 </FreelanceShell>
 );
};

export default OrdersPage;
