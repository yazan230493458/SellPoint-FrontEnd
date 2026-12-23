"use client";

import React, { useMemo, useState } from "react";
import {
 BarChart3,
 Boxes,
 CreditCard,
 ExternalLink,
 Files,
 Gem,
 LayoutDashboard,
 Megaphone,
 Menu,
 Package,
 Palette,
 PanelLeftClose,
 PanelLeftOpen,
 Percent,
 Receipt,
 Settings,
 ShoppingBag,
 Sparkles,
 Store,
 Tags,
 Truck,
 Users,
 Wallet,
 X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useStoreStore } from "@/store/store.store";
import { usePathname } from "@/i18n/navigation";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import Button from "@/app/[locale]/components/ui/Button";
import { assetUrl } from "@/lib/api";
import { createBorder } from "@/lib/border";
import { circle } from "@/lib/circle";
import { storeDashboardHref, storefrontHref } from "@/lib/stores";
import ThemeToggle from "@/app/[locale]/components/ui/ThemeToggle";

type StoreAsideProps = {
 collapsed?: boolean;
 onCollapsedChange?: (collapsed: boolean) => void;
};

const StoreAside = ({ collapsed = false, onCollapsedChange }: StoreAsideProps) => {
 const t = useTranslations("StoreAside");
 const pathname = usePathname();
 const currentStore = useStoreStore((state) => state.currentStore);
 const [isOpen, setIsOpen] = useState(false);

 const storeName = currentStore?.step1?.storeName?.trim() || "";
 const storeImage = currentStore?.step2?.image
 ? assetUrl(currentStore.step2.image)
 : "";
 const href = (section = "") =>
 storeName ? storeDashboardHref(storeName, section) : "/my-stores";
 const publicHref = storeName ? storefrontHref(storeName) : "/my-stores";

 const groups = useMemo(
 () => [
 {
 id: "main",
 label: t("groupMain"),
 items: [{ href: href(), label: t("overview"), icon: LayoutDashboard, exact: true }],
 },
 {
 id: "manage",
 label: t("groupManage"),
 items: [
 { href: href("products"), label: t("products"), icon: Package },
 { href: href("categories"), label: t("categories"), icon: Tags },
 { href: href("orders"), label: t("orders"), icon: ShoppingBag },
 { href: href("customers"), label: t("customers"), icon: Users },
 { href: href("inventory"), label: t("inventory"), icon: Boxes },
 { href: href("discounts"), label: t("discounts"), icon: Percent },
 ],
 },
 {
 id: "appearance",
 label: t("groupAppearance"),
 items: [
 { href: href("pages"), label: t("pages"), icon: Files },
 { href: href("design"), label: t("design"), icon: Palette },
 { href: href("navigation"), label: t("navigation"), icon: Menu },
 ],
 },
 {
 id: "marketing",
 label: t("groupMarketing"),
 items: [
 { href: href("marketing"), label: t("marketing"), icon: Megaphone },
 { href: href("promotions"), label: t("promotions"), icon: Sparkles },
 { href: href("analytics"), label: t("analytics"), icon: BarChart3 },
 ],
 },
 {
 id: "finance",
 label: t("groupFinance"),
 items: [
 { href: href("sales"), label: t("sales"), icon: Wallet },
 { href: href("transactions"), label: t("transactions"), icon: Receipt },
 ],
 },
 {
 id: "config",
 label: t("groupConfig"),
 items: [
 { href: href("settings"), label: t("settings"), icon: Settings, exact: true },
 { href: href("settings/shipping"), label: t("shipping"), icon: Truck },
 { href: href("settings/payments"), label: t("payments"), icon: CreditCard },
 { href: href("subscription"), label: t("subscription"), icon: Gem },
 ],
 },
 ],
 [storeName, t],
 );

 const normalize = (value: string) => {
 try {
 return decodeURIComponent(value);
 } catch {
 return value;
 }
 };

 const isActive = (itemHref: string, exact?: boolean) => {
 const current = normalize(pathname);
 const target = normalize(itemHref);
 if (exact) return current === target;
 return current === target || current.startsWith(`${target}/`);
 };

 const rail = collapsed;

 return (
 <>
 <div className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-line-accent bg-canvas/92 px-4 text-ink backdrop-blur-md lg:hidden">
 <BaseLink href={href()} className="font-bold tracking-wide text-ink">
 {storeName || t("brand")}
 </BaseLink>
 <div className="flex items-center gap-1">
 <ThemeToggle />
 <Button
 type="button"
 aria-label={isOpen ? t("closeMenu") : t("openMenu")}
 onClick={() => setIsOpen((open) => !open)}
 className="inline-flex size-10 items-center justify-center border border-violet-400/30 bg-violet-600/20 text-accent-fg"
 >
 {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
 </Button>
 </div>
 </div>

 {isOpen ? (
 <button
 type="button"
 aria-label={t("closeMenu")}
 className="fixed inset-0 z-40 bg-black/60 lg:hidden"
 onClick={() => setIsOpen(false)}
 />
 ) : null}

 {createBorder(
 <aside
 className={`fixed inset-s-0 top-0 bottom-0 z-50 flex h-full flex-col overflow-visible bg-canvas/92 text-ink shadow-[0_0_24px_rgba(124,58,237,0.16)] backdrop-blur-md transition-[width,transform] duration-200 ${
 rail ? "lg:w-20" : "lg:w-72"
 } w-72 ${
 isOpen ? "translate-x-0" : "max-lg:-translate-x-full max-lg:rtl:translate-x-full"
 }`}
 >
 <div className="pointer-events-none absolute inset-0 overflow-hidden">
 {circle(40, 40, 120)}
 {circle(220, 520, 110)}
 </div>

 <div className="relative flex h-full flex-col gap-4 overflow-y-auto p-3">
 <div className="flex items-center justify-between gap-2 px-1">
 <BaseLink href="/" className="flex min-w-0 items-center gap-2 text-lg font-bold tracking-wide">
 <span className="inline-flex size-9 shrink-0 items-center justify-center bg-violet-600">
 <Store className="size-5 text-white" />
 </span>
 {rail ? null : t("brand")}
 </BaseLink>
 <div className={`hidden lg:flex ${rail ? "flex-col items-center" : "items-center gap-1"}`}>
 <ThemeToggle />
 <Button
 type="button"
 className="inline-flex size-9 items-center justify-center text-ink-secondary hover:bg-violet-500/15 hover:text-ink"
 aria-label={rail ? t("expand") : t("collapse")}
 onClick={() => onCollapsedChange?.(!rail)}
 >
 {rail ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
 </Button>
 </div>
 </div>

 <div className="border border-line-accent bg-surface/80 p-3">
 <div className={`flex items-center gap-3 ${rail ? "justify-center" : ""}`}>
 <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden border border-violet-400/40 bg-surface">
 {storeImage ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img
 src={storeImage}
 alt={storeName || t("storeFallback")}
 className="size-full object-cover"
 />
 ) : (
 <Store className="size-5 text-accent-fg" />
 )}
 </div>
 {rail ? null : (
 <div className="min-w-0">
 <p className="truncate font-semibold">{storeName || t("storeFallback")}</p>
 <span className="mt-1 inline-flex items-center gap-1.5 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-success-fg">
 <span className="size-1.5 bg-emerald-400" />
 {t("active")}
 </span>
 </div>
 )}
 </div>
 {storeName && !rail ? (
 <BaseLink
 href={publicHref}
 className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent-fg hover:text-accent-fg"
 >
 <ExternalLink className="size-3.5" />
 {t("viewStore")}
 </BaseLink>
 ) : null}
 </div>

 <nav className="flex flex-col gap-4" aria-label={t("navLabel")}>
 {groups.map((group) => (
 <div key={group.id} className="flex flex-col gap-1">
 {rail ? null : (
 <p className="px-2 text-[11px] font-semibold uppercase tracking-wide text-subtle">
 {group.label}
 </p>
 )}
 {group.items.map((item) => {
 const Icon = item.icon;
 const active = isActive(item.href, "exact" in item ? item.exact : false);
 return (
 <BaseLink
 key={item.href}
 href={item.href}
 title={item.label}
 aria-current={active ? "page" : undefined}
 onClick={() => setIsOpen(false)}
 className={`flex min-h-10 items-center gap-3 px-2.5 py-2 text-sm font-medium transition-colors duration-150 ${
 rail ? "justify-center" : ""
 } ${
 active
 ? "bg-violet-600 text-white"
 : "text-ink-secondary hover:bg-violet-500/15 hover:text-ink"
 }`}
 >
 <Icon className="size-5 shrink-0" />
 {rail ? <span className="sr-only">{item.label}</span> : <span>{item.label}</span>}
 </BaseLink>
 );
 })}
 </div>
 ))}
 </nav>

 {rail ? (
 <BaseLink
 href="/plans"
 aria-label={t("viewPlans")}
 className="mt-auto inline-flex size-10 items-center justify-center self-center border border-violet-400/30 bg-violet-600/20 text-accent-fg"
 >
 <Gem className="size-4" />
 </BaseLink>
 ) : (
 <div className="mt-auto border border-line-accent bg-linear-to-br from-violet-600/30 via-surface to-canvas p-4">
 <div className="flex items-center gap-2 text-accent-fg">
 <Sparkles className="size-4" />
 <p className="text-sm font-semibold">{t("upgradeTitle")}</p>
 </div>
 <p className="mt-2 text-xs leading-5 text-ink-secondary">{t("upgradeDescription")}</p>
 <BaseLink
 href="/plans"
 className="mt-3 inline-flex items-center justify-center bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500"
 >
 {t("viewPlans")}
 </BaseLink>
 </div>
 )}
 </div>
 </aside>,
 )}
 </>
 );
};

export default StoreAside;
