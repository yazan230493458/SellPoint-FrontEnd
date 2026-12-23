"use client";

import React, { useState, useMemo, useEffect } from "react";
import Header from "@/app/[locale]/components/main/Header";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import BaseButton from "@/app/[locale]/components/ui/BaseButton";
import { isSafeInternalHref } from "@/lib/safe-href";
import {
 useNotificationStore,
 NotificationItem,
} from "@/store/notification.store";
import {
 Bell,
 CheckCheck,
 Trash2,
 Info,
 CheckCircle2,
 AlertTriangle,
 XCircle,
 ExternalLink,
 Filter,
 BellOff,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { apiRequest } from "@/lib/api";
import { useUserStore } from "@/store/user.store";
import { useHydrated } from "@/lib/use-hydrated";
import { formatDateTime } from "@/lib/intl-format";

const MyNotificationsPage = () => {
 const t = useTranslations("MyNotificationsPage");
 const locale = useLocale();
 const mounted = useHydrated();
 const [activeTab, setActiveTab] = useState<"all" | "unread">("all");

 const setNotifications = useNotificationStore((state) => state.setNotifications);
 const isAuthenticated = useUserStore((state) => state.isAuthenticated);
 const sessionReady = useUserStore((state) => state.sessionReady);

 useEffect(() => {
 if (!sessionReady || !isAuthenticated) return;
 void apiRequest<{ notifications: Array<{ id: number; title: string; message: string; type: string; isRead: boolean; createdAt: string; href: string | null }> }>("/api/notifications")
 .then((result) => {
 const mapped: NotificationItem[] = result.notifications.map((item) => ({
 id: String(item.id),
 title: item.title,
 message: item.message,
 type: item.type === "SUCCESS" || item.type === "REVIEW" ? "success" : item.type === "WARNING" || item.type === "REPORT" ? "warning" : item.type === "ERROR" || item.type === "SECURITY" ? "error" : "info",
 createdAt: item.createdAt,
 isRead: item.isRead,
 ...(item.href ? { href: item.href } : {}),
 }));
 setNotifications(mapped);
 })
 .catch(() => undefined);
 }, [isAuthenticated, sessionReady, setNotifications]);

 const {
 notifications,
 markAsRead,
 markAllAsRead,
 removeNotification,
 clearNotifications,
 } = useNotificationStore();

 const unreadCount = mounted ? notifications.filter((item) => !item.isRead).length : 0;

 const filteredNotifications = useMemo(() => {
 if (!mounted) return [];
 if (activeTab === "unread") {
 return notifications.filter((n) => !n.isRead);
 }
 return notifications;
 }, [notifications, activeTab, mounted]);

 const getIcon = (type: NotificationItem["type"]) => {
 switch (type) {
 case "success":
 return <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />;
 case "warning":
 return <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />;
 case "error":
 return <XCircle className="w-5 h-5 text-rose-500 shrink-0" />;
 case "info":
 default:
 return <Info className="w-5 h-5 text-violet-400 shrink-0" />;
 }
 };

 const getTypeBadgeStyle = (type: NotificationItem["type"]) => {
 switch (type) {
 case "success":
 return "bg-emerald-500/10 text-success-fg dark:text-emerald-400 border-emerald-500/20";
 case "warning":
 return "bg-amber-500/10 text-warning-fg dark:text-amber-400 border-amber-500/20";
 case "error":
 return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20";
 case "info":
 default:
 return "bg-violet-500/10 text-accent-fg dark:text-accent-fg border-violet-500/20";
 }
 };

 const formatDate = (dateString: string) =>
 formatDateTime(dateString, locale, {
 month: "short",
 day: "numeric",
 hour: "2-digit",
 minute: "2-digit",
 year: undefined,
 }) || dateString;

 if (!mounted) {
 return null;
 }

 return (
 <>
 <Header />
 <main className="min-h-dvh mt-30 pb-16 px-5 max-w-5xl mx-auto text-ink transition-colors duration-200">
 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-line">
 <div className="flex items-center gap-3">
 <div className="p-3 bg-surface/80 border border-line-accent shadow-sm relative">
 <Bell className="w-6 h-6 text-ink" />
 {unreadCount > 0 && (
 <span className="absolute -top-1 -end-1 flex h-4 w-4 items-center justify-center bg-violet-600 text-[10px] font-bold text-white ring-2 ring-canvas">
 {unreadCount}
 </span>
 )}
 </div>
 <div>
 <div className="flex items-center gap-2">
 <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
 {t("title")}
 </h1>
 </div>
 <p className="mt-1 text-xs leading-6 text-muted-ink sm:text-sm">
 {t("subtitle")}
 </p>
 </div>
 </div>

 {/* Action Header Buttons */}
 <div className="flex items-center gap-2.5 self-start md:self-auto">
 {notifications.length > 0 && (
 <>
 <BaseButton
 type="button"
 variant="ghost"
 onClick={() => {
 void apiRequest("/api/notifications/read-all", { method: "PATCH" }).catch(() => undefined);
 markAllAsRead();
 }}
 className="h-10 gap-1.5 border border-line bg-surface px-3.5 py-0 text-xs font-semibold text-ink-secondary shadow-sm hover:bg-raised dark:border-line dark:bg-raised dark:text-ink-secondary dark:hover:bg-raised"
 >
 <CheckCheck className="w-4 h-4 text-emerald-500" />
 <span>{t("markAllAsRead")}</span>
 </BaseButton>

 <BaseButton
 type="button"
 variant="ghost"
 onClick={clearNotifications}
 className="h-10 gap-1.5 border border-rose-200 bg-rose-50 px-3.5 py-0 text-xs font-semibold text-rose-600 shadow-sm hover:bg-rose-100 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-400 dark:hover:bg-rose-900/40"
 >
 <Trash2 className="w-4 h-4" />
 <span>{t("clearAll")}</span>
 </BaseButton>
 </>
 )}
 </div>
 </div>

 {/* Filter Controls */}
 <div className="flex items-center justify-between my-6">
 <div className="flex items-center gap-2 p-1 bg-surface/60 border border-line-accent w-fit">
 <BaseButton
 type="button"
 variant="ghost"
 onClick={() => setActiveTab("all")}
 className={`h-auto gap-2 px-4 py-2 text-xs font-semibold ${
 activeTab === "all"
 ? "bg-violet-600 text-white shadow-[0_0_18px_rgba(124,58,237,0.22)]"
 : "text-subtle hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 <span>{t("all")}</span>
 <span className="px-1.5 py-0.5 text-[10px] bg-raised dark:bg-raised text-ink-secondary dark:text-ink-secondary">
 {notifications.length}
 </span>
 </BaseButton>

 <BaseButton
 type="button"
 variant="ghost"
 onClick={() => setActiveTab("unread")}
 className={`h-auto gap-2 px-4 py-2 text-xs font-semibold ${
 activeTab === "unread"
 ? "bg-violet-600 text-white shadow-[0_0_18px_rgba(124,58,237,0.22)]"
 : "text-subtle hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 <span>{t("unread")}</span>
 {unreadCount > 0 && (
 <span className="bg-violet-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
 {unreadCount}
 </span>
 )}
 </BaseButton>
 </div>

 <div className="hidden sm:flex items-center gap-1 text-xs text-muted-ink">
 <Filter className="w-3.5 h-3.5" />
 <span>{t("sortedByNewest")}</span>
 </div>
 </div>

 {/* Notifications List */}
 {filteredNotifications.length === 0 ? (
 <div className="flex flex-col items-center justify-center p-12 sm:p-16 bg-surface/50 border border-line dark:border-line text-center gap-4 shadow-sm my-6">
 <div className="p-4 bg-surface text-muted-ink dark:text-subtle">
 <BellOff className="w-8 h-8" />
 </div>
 <div className="flex flex-col gap-1 max-w-sm">
 <h3 className="font-bold text-base text-ink-secondary dark:text-ink-secondary">
 {activeTab === "unread"
 ? t("noUnreadNotifications")
 : t("noNotifications")}
 </h3>
 <p className="text-xs text-subtle dark:text-muted-ink">
 {t("emptyStateDescription")}
 </p>
 </div>
 </div>
 ) : (
 <div className="flex flex-col gap-3">
 {filteredNotifications.map((notification) => {
 const cardContent = (
 <div
 className={`group relative p-4 sm:p-5 border transition-all duration-200 flex flex-col sm:flex-row items-start justify-between gap-4 ${
 notification.isRead
 ? "bg-surface/60 dark:bg-surface/40 border-line dark:border-line"
 : "bg-surface border-line-accent shadow-md shadow-black/5"
 }`}
 >
 {!notification.isRead && (
 <span className="absolute top-4 end-4 h-2.5 w-2.5 bg-violet-500 ring-4 ring-violet-500/20 sm:top-5 sm:end-5" />
 )}

 <div className="flex items-start gap-3.5 w-full">
 <div className="mt-0.5 p-2 bg-surface/80 border border-line-accent">
 {getIcon(notification.type)}
 </div>

 <div className="flex flex-col gap-1 pr-6 sm:pr-0 w-full">
 <div className="flex flex-wrap items-center gap-2">
 <h4
 className={`text-sm font-bold tracking-tight ${
 notification.isRead
 ? "text-ink-secondary dark:text-ink-secondary"
 : "text-ink"
 }`}
 >
 {notification.title}
 </h4>
 <span
 className={`text-[10px] font-semibold px-2 py-0.5 border ${getTypeBadgeStyle(
 notification.type
 )} uppercase tracking-wider`}
 >
 {notification.type}
 </span>
 </div>

 <p className="text-xs text-muted-ink dark:text-muted-ink leading-relaxed max-w-2xl mt-0.5">
 {notification.message}
 </p>

 <div className="flex items-center gap-3 mt-2">
 <span className="text-[11px] font-medium text-muted-ink dark:text-subtle">
 {formatDate(notification.createdAt)}
 </span>

 {isSafeInternalHref(notification.href) && (
 <span className="text-[11px] font-semibold text-accent-fg dark:text-accent-fg flex items-center gap-1 group-hover:underline">
 <span>{t("viewDetails")}</span>
 <ExternalLink className="w-3 h-3" />
 </span>
 )}
 </div>
 </div>
 </div>

 {/* Actions for Item */}
 <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-line dark:border-line w-full sm:w-auto justify-end">
 {!notification.isRead && (
 <BaseButton
 type="button"
 variant="ghost"
 size="icon"
 aria-label={t("markAsRead")}
 onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
 e.preventDefault();
 e.stopPropagation();
 markAsRead(notification.id);
 void apiRequest(`/api/notifications/${notification.id}/read`, {
 method: "PATCH",
 }).catch(() => undefined);
 }}
 className="size-9 p-0 text-muted-ink hover:bg-surface hover:text-success-fg dark:hover:bg-raised dark:hover:text-emerald-400"
 >
 <CheckCheck className="w-4 h-4" />
 </BaseButton>
 )}

 <BaseButton
 type="button"
 variant="ghost"
 size="icon"
 aria-label={t("delete")}
 onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
 e.preventDefault();
 e.stopPropagation();
 removeNotification(notification.id);
 void apiRequest(`/api/notifications/${notification.id}`, {
 method: "DELETE",
 }).catch(() => undefined);
 }}
 className="size-9 p-0 text-muted-ink hover:bg-surface hover:text-rose-600 dark:hover:bg-raised dark:hover:text-rose-400"
 >
 <Trash2 className="w-4 h-4" />
 </BaseButton>
 </div>
 </div>
 );

 const destination = isSafeInternalHref(notification.href)
 ? notification.href
 : null;

 return destination ? (
 <BaseLink
 key={notification.id}
 href={destination}
 onClick={() => {
 if (!notification.isRead) {
 markAsRead(notification.id);
 void apiRequest(`/api/notifications/${notification.id}/read`, { method: "PATCH" }).catch(() => undefined);
 }
 }}
 className="block"
 >
 {cardContent}
 </BaseLink>
 ) : (
 <BaseButton
 key={notification.id}
 type="button"
 variant="ghost"
 onClick={() => {
 if (!notification.isRead) {
 markAsRead(notification.id);
 void apiRequest(`/api/notifications/${notification.id}/read`, { method: "PATCH" }).catch(() => undefined);
 }
 }}
 className="h-auto w-full whitespace-normal bg-transparent p-0 text-start hover:bg-transparent"
 >
 {cardContent}
 </BaseButton>
 );
 })}
 </div>
 )}
 </main>
 </>
 );
};

export default MyNotificationsPage;