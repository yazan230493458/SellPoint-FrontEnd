"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import FreelanceShell from "../../../components/freelance/FreelanceShell";
import BaseButton from "../../../components/ui/BaseButton";
import BaseLink from "../../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { isSafeCheckoutUrl } from "@/lib/safe-href";
import { formatMoney } from "@/lib/format-price";
import { freelanceAreaClass, freelanceChatHref, freelanceStatusKey } from "@/lib/freelance";
import { useUserStore } from "@/store/user.store";

type OrderDetail = {
 id: number;
 title: string;
 status: string;
 amount: string;
 currency: string;
 requirements: string;
 role: "buyer" | "seller";
 buyer: { username: string | null };
 seller: { username: string | null };
 deliveries: Array<{ id: number; message: string }>;
 revisionNotes: Array<{ id: number; message: string }>;
 attachments: Array<{ id: number; url: string }>;
 review: { id: number } | null;
};

const OrderDetailPage = () => {
 const t = useTranslations("Freelance");
 const locale = useLocale();
 const params = useParams<{ id: string }>();
 const username = useUserStore((state) => state.user?.settings.account.username?.trim() ?? "");
 const [order, setOrder] = useState<OrderDetail | null>(null);
 const [message, setMessage] = useState("");
 const [rating, setRating] = useState("5");
 const [error, setError] = useState("");
 const [notice, setNotice] = useState("");

 const load = () => {
 void apiRequest<{ order: OrderDetail }>(`/api/freelance/orders/${params.id}`)
 .then((result) => setOrder(result.order))
 .catch(() => setError(t("loadFailed")));
 };

 useEffect(() => {
 void apiRequest<{ order: OrderDetail }>(`/api/freelance/orders/${params.id}`)
 .then((result) => setOrder(result.order))
 .catch(() => setError(t("loadFailed")));
 }, [params.id, t]);

 const act = (path: string, body?: unknown) => {
 void apiRequest(`/api/freelance/orders/${params.id}/${path}`, { method: "POST", ...(body ? { body } : {}) })
 .then(load)
 .catch((err: Error) => setError(err.message));
 };

 if (!order) return <FreelanceShell requireAuth returnPath={`/freelance/orders/${params.id}`} title={t("orders")}>{error || <div className="h-32 animate-pulse bg-raised" />}</FreelanceShell>;
 const partner = order.role === "buyer" ? order.seller.username : order.buyer.username;
 const chatHref = freelanceChatHref(username, partner, { serviceOrderId: order.id });

 return (
 <FreelanceShell requireAuth returnPath={`/freelance/orders/${params.id}`} title={order.title} subtitle={`${freelanceStatusKey(order.status) ? t(freelanceStatusKey(order.status)) : order.status} · ${formatMoney(order.amount, order.currency)}`}>
 <div className="grid gap-4 border border-line bg-surface p-5">
 <p className="whitespace-pre-wrap text-sm">{order.requirements}</p>
 {chatHref ? <BaseLink href={chatHref}>{t("messages")}</BaseLink> : null}
 {order.role === "buyer" && order.status === "PENDING_PAYMENT" ? (
 <BaseButton onClick={() => {
 void apiRequest<{ checkout: { checkoutUrl: string | null } | null; message: string }>(`/api/freelance/orders/${order.id}/checkout`, {
 method: "POST",
 body: { paymentMethod: "mada", locale: locale.startsWith("ar") ? "ar" : "en" },
 }).then((result) => {
 if (isSafeCheckoutUrl(result.checkout?.checkoutUrl)) window.location.assign(result.checkout.checkoutUrl);
 else setNotice(t("providerUnavailable"));
 }).catch((err: Error) => setError(err.message));
 }}>{t("payNow")}</BaseButton>
 ) : null}
 {order.role === "seller" && order.status === "PAID" ? <BaseButton onClick={() => act("start")}>{t("startOrder")}</BaseButton> : null}
 {order.role === "seller" && (order.status === "IN_PROGRESS" || order.status === "REVISION_REQUESTED") ? (
 <BaseButton onClick={() => act("deliver", { message: message || t("deliveredNote") })}>{t("deliver")}</BaseButton>
 ) : null}
 {order.role === "buyer" && order.status === "DELIVERED" ? (
 <div className="flex flex-wrap gap-2">
 <BaseButton onClick={() => act("accept")}>{t("accept")}</BaseButton>
 <BaseButton variant="outline" onClick={() => act("revision", { message: message || t("revisionNote") })}>{t("requestRevision")}</BaseButton>
 </div>
 ) : null}
 {order.role === "buyer" && (order.status === "PENDING_PAYMENT" || order.status === "PAID") ? (
 <BaseButton variant="outline" onClick={() => act("cancel")}>{t("cancelOrder")}</BaseButton>
 ) : null}
 {["PAID", "IN_PROGRESS", "DELIVERED", "REVISION_REQUESTED"].includes(order.status) ? (
 <BaseButton variant="outline" onClick={() => act("dispute", { message: message || t("disputeNote") })}>{t("dispute")}</BaseButton>
 ) : null}
 <textarea className={freelanceAreaClass} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t("deliveryMessage")} />
 <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={t("uploadImages")} onChange={(event) => {
 const file = event.target.files?.[0];
 if (!file) return;
 const formData = new FormData();
 formData.append("images", file);
 void apiRequest(`/api/freelance/orders/${order.id}/files`, { method: "POST", formData }).then(load).catch((err: Error) => setError(err.message));
 }} />
 {order.attachments?.map((item) => (
 <a key={item.id} className="text-sm text-violet-500" href={`/api/freelance/orders/${order.id}/files/${encodeURIComponent(item.url)}`}>{t("openFile")}</a>
 ))}
 {order.deliveries.map((item) => <p key={item.id} className="text-sm">{item.message}</p>)}
 {order.revisionNotes.map((item) => <p key={item.id} className="text-sm">{item.message}</p>)}
 {order.role === "buyer" && order.status === "COMPLETED" && !order.review ? (
 <div className="flex gap-2">
 <input className="h-11 w-20 border border-line bg-surface px-2" value={rating} onChange={(e) => setRating(e.target.value)} aria-label={t("rating")} />
 <BaseButton onClick={() => {
 void apiRequest(`/api/freelance/orders/${order.id}/review`, { method: "POST", body: { rating: Number(rating), text: message } }).then(load).catch((err: Error) => setError(err.message));
 }}>{t("submitReview")}</BaseButton>
 </div>
 ) : null}
 {notice ? <p className="text-sm">{notice}</p> : null}
 {error ? <p className="text-sm text-red-500">{error}</p> : null}
 <p className="text-xs text-ink-secondary">{t("paymentNote")}</p>
 </div>
 </FreelanceShell>
 );
};

export default OrderDetailPage;
