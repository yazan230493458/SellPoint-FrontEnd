"use client";

import { useMemo, useState } from "react";
import { useHydrated, useSessionGate } from "@/lib/use-hydrated";
import { useTranslations } from "next-intl";
import { useCatalogLabel } from "@/lib/use-catalog-label";
import Image from "next/image";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import {
 Activity,
 Trash2,
 ExternalLink,
 Search,
 LayoutGrid,
 List,
 Heart,
 Store,
 Megaphone,
 ShieldAlert,
 Clock3,
 Sparkles,
} from "lucide-react";
import SettingsPage from "../page";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import InputField from "../../components/ui/InputField";
import handleShowAlert from "../../Functions/handleShowAlert";
import {
 useActivityLogStore,
 type ActivityItem,
} from "@/store/activity-log.store";
import { redirect } from "next/navigation";
import { features } from "@/app/[locale]/features";
import { isSafeInternalHref } from "@/lib/safe-href";

type FilterType = "all" | ActivityItem["type"];

const ActivityLogPage = () => {
 const t = useTranslations("ActivityLogPage");
 const catalogLabel = useCatalogLabel();

 const { pending, isAuthenticated } = useSessionGate();
 const activities = useActivityLogStore((state) => state.activities);
 const removeActivity = useActivityLogStore((state) => state.removeActivity);
 const clearActivities = useActivityLogStore((state) => state.clearActivities);

 const [isGrid, setIsGrid] = useState(false);
 const [searchQuery, setSearchQuery] = useState("");
 const [filterType, setFilterType] = useState<FilterType>("all");
 const mounted = useHydrated();

 const filteredActivities = useMemo(() => {
 const query = searchQuery.trim().toLowerCase();

 return activities.filter((item) => {
 if (!features.stores && item.type === "store") return false;
 const matchesType = filterType === "all" || item.type === filterType;
 const matchesSearch = [
 item.actionTitle,
 item.description,
 item.category,
 ].some((value) => value.toLowerCase().includes(query));

 return matchesType && matchesSearch;
 });
 }, [activities, filterType, searchQuery]);

 if (pending) {
 return (
 <div className="flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
 <div className="h-10 w-40 animate-pulse border border-line-accent bg-surface motion-reduce:animate-none" />
 </div>
 );
 }
 if (!isAuthenticated) {
 redirect("/log-in");
 }

 const handleRemoveItem = (id: string | number) => {
 removeActivity(id);
 handleShowAlert(t("removedTitle"), t("removedDescription"));
 };

 const handleClearAll = () => {
 if (!activities.length) {
 handleShowAlert(t("noChange"), t("emptyDescription"));
 return;
 }

 clearActivities();
 handleShowAlert(t("clearedTitle"), t("clearedDescription"));
 };

 const filters: { key: FilterType; label: string }[] = [
 { key: "all", label: t("all") },
 { key: "favorite", label: t("favorites") },
 { key: "ad", label: t("ads") },
 ...(features.stores
 ? [{ key: "store" as const, label: t("stores") }]
 : []),
 { key: "security", label: t("security") },
 ];

 const getActivityBadge = (type: ActivityItem["type"]) => {
 const badges = {
 favorite: {
 icon: Heart,
 color: "bg-rose-500/10 text-rose-500 border-rose-500/20",
 label: t("favorites"),
 },
 ad: {
 icon: Megaphone,
 color: "bg-violet-500/10 text-violet-400 border-violet-500/20",
 label: t("ads"),
 },
 store: {
 icon: Store,
 color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
 label: t("stores"),
 },
 security: {
 icon: ShieldAlert,
 color: "bg-amber-500/10 text-amber-500 border-amber-500/20",
 label: t("security"),
 },
 };

 return badges[type];
 };

 if (!mounted) {
 return (
 <div className="flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
 <div className="h-10 w-40 animate-pulse border border-line-accent bg-surface motion-reduce:animate-none" />
 </div>
 );
 }

 return (
 <SettingsPage className="flex flex-col gap-6">
 <Alert />

 <div className="flex flex-col sm:flex-row sm:min-h-20 items-start sm:items-center justify-between gap-4 border-b border-line pb-5 sm:pb-0">
 <div className="flex flex-col gap-1">
 <div className="flex items-center gap-2.5">
 <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
 {t("title")}
 </h1>
 <span className=" border border-line-accent bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink">
 {activities.length}
 </span>
 </div>
 <p className="text-sm text-subtle dark:text-muted-ink max-w-lg">
 {t("subtitle")}
 </p>
 </div>

 {activities.length > 0 && (
 <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-3">
 <div className="flex items-center gap-1 border border-line-accent bg-surface p-1">
 {[
 { grid: false, icon: List, label: t("listView") },
 { grid: true, icon: LayoutGrid, label: t("gridView") },
 ].map(({ grid, icon: Icon, label }) => (
 <Button
 key={label}
 type="button"
 aria-label={label}
 title={label}
 onClick={() => setIsGrid(grid)}
 className={` p-2 transition-colors ${
 isGrid === grid
 ? "bg-violet-600 text-white"
 : "text-muted-ink hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 <Icon className="h-4 w-4" />
 </Button>
 ))}
 </div>

 <Button
 type="button"
 onClick={handleClearAll}
 className=" px-4 py-2 text-ink transition-colors"
 >
 <Trash2 className="h-4 w-4 text-red-500" />
 <span className="text-red-500">{t("clearAll")}</span>
 </Button>
 </div>
 )}
 </div>

 <div className="flex flex-col gap-6">
 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
 <div className="relative w-full max-w-md">
 <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink z-10" />

 <InputField
 type="search"
 value={searchQuery}
 onChange={(event) => setSearchQuery(event.target.value)}
 placeholder={t("searchPlaceholder")}
 aria-label={t("searchPlaceholder")}
 className="w-full bg-surface/60 py-2.5 ps-9 pe-4 text-xs"
 />
 </div>

 {activities.length > 0 && (
 <div className="flex items-center gap-1.5 overflow-x-auto border border-line-accent bg-surface p-1">
 {filters.map(({ key, label }) => (
 <Button
 key={key}
 type="button"
 onClick={() => setFilterType(key)}
 className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-semibold transition-all ${
 filterType === key
 ? "bg-surface dark:bg-raised text-ink shadow-sm"
 : "text-subtle hover:text-ink dark:hover:text-ink"
 }`}
 >
 {label}
 </Button>
 ))}
 </div>
 )}
 </div>

 {filteredActivities.length === 0 ? (
 <div className="flex w-full flex-col items-center justify-center gap-4 border border-line bg-surface/50 dark:bg-surface/40 p-12 text-center backdrop-blur-xl">
 <div className=" bg-surface p-4 text-muted-ink border border-line-accent">
 <Activity className="h-8 w-8" />
 </div>

 <div className="flex flex-col gap-1">
 <h3 className="text-lg font-bold text-ink">
 {searchQuery.trim() || filterType !== "all"
 ? t("noResultsTitle")
 : t("emptyTitle")}
 </h3>

 <p className="text-sm text-subtle dark:text-muted-ink max-w-sm">
 {searchQuery.trim() || filterType !== "all"
 ? t("noResultsDescription")
 : t("emptyDescription")}
 </p>
 </div>
 </div>
 ) : (
 <div
 className={
 isGrid
 ? "grid grid-cols-1 md:grid-cols-2 gap-4"
 : "flex flex-col gap-3"
 }
 >
 {filteredActivities.map((item) => {
 const badge = getActivityBadge(item.type);
 const BadgeIcon = badge.icon;

 return (
 <div
 key={`${item.type}-${item.id}`}
 className={`group relative flex ${
 isGrid ? "flex-col" : "flex-row"
 } items-start sm:items-center gap-4 border border-line dark:border-line bg-surface/70 dark:bg-surface/60 backdrop-blur-xl p-5 shadow-xl shadow-black/5 dark:shadow-black/10 transition-all duration-300`}
 >
 <div
 className={`relative ${
 isGrid ? "h-36 w-full" : "h-16 w-16 sm:h-20 sm:w-20"
 } flex shrink-0 items-center justify-center overflow-hidden border border-line-accent bg-surface`}
 >
 {item.imageUrl ? (
 <Image
 src={item.imageUrl}
 alt={item.actionTitle}
 fill
 sizes={
 isGrid ? "(max-width: 768px) 100vw, 50vw" : "80px"
 }
 className="object-cover transition-transform duration-300 group-hover:scale-105"
 />
 ) : (
 <BadgeIcon className="h-8 w-8 text-muted-ink" />
 )}
 </div>

 <div className="flex min-w-0 w-full flex-1 flex-col gap-2">
 <div className="flex items-center justify-between gap-2">
 <div className="flex min-w-0 items-center gap-2 flex-wrap">
 <span
 className={`inline-flex shrink-0 items-center gap-1 border px-2 py-0.5 text-[11px] font-bold ${badge.color}`}
 >
 <BadgeIcon className="h-3 w-3" />
 <span>{badge.label}</span>
 </span>

 <h3 className="truncate text-base font-bold text-ink">
 {item.actionTitle}
 </h3>

 <div className="flex items-center gap-1 bg-surface/80 dark:bg-raised px-2 py-0.5 text-[10px] font-semibold text-ink border border-line">
 <Sparkles className="h-3 w-3 text-amber-400" />
 <span>
 {item.category
 .split(", ")
 .map((part) =>
 part === "Ads" ? t("ads") : catalogLabel(part),
 )
 .join(", ")}
 </span>
 </div>
 </div>

 <Button
 type="button"
 aria-label={t("removeActivity")}
 onClick={() => handleRemoveItem(item.id)}
 className="shrink-0 p-2 text-muted-ink transition-colors hover:bg-violet-500/10 hover:text-red-500"
 >
 <Trash2 className="h-4 w-4" />
 </Button>
 </div>

 <p className="line-clamp-2 text-xs text-muted-ink dark:text-muted-ink">
 {item.description}
 </p>

 <div className="mt-auto flex items-center justify-between gap-3 border-t border-line dark:border-line pt-3">
 <div className="flex items-center gap-1.5 text-xs text-muted-ink dark:text-subtle">
 <Clock3 className="h-3.5 w-3.5" />
 <span>{item.timestamp}</span>
 </div>

 {item.href && isSafeInternalHref(item.href) && (
 <BaseLink
 href={item.href}
 className="inline-flex shrink-0 items-center gap-1.5 bg-surface dark:bg-surface px-3 py-1.5 text-xs font-semibold text-ink dark:text-ink transition-opacity hover:opacity-90 shadow-md shadow-black/5"
 >
 <span>{t("viewDetails")}</span>
 <ExternalLink className="h-3.5 w-3.5" />
 </BaseLink>
 )}
 </div>
 </div>
 </div>
 );
 })}
 </div>
 )}
 </div>
 </SettingsPage>
 );
};

export default ActivityLogPage;
