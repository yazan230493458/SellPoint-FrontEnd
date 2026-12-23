"use client";

import React from "react";
import { ShoppingCart, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import Button from "../ui/Button";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import type { HeaderButtonConfig } from "@/lib/store-editor.types";
import {
 isExternalHeaderButtonHref,
 isSafeHeaderButtonHref,
} from "@/lib/store-header-buttons";
import { resolveStoreHeaderIcon } from "@/lib/store-header-icons";

type ShopHeaderProps = {
 storeName?: string;
 navAlignment?: "left" | "center" | "right";
 navButtons?: Array<{ id: string; label: string }>;
 rightNavButtons?: Array<{ id: string; label: string }>;
 headerButtons?: HeaderButtonConfig[];
 totalCartCount?: number;
 setIsCartOpen?: (isOpen: boolean) => void;
 searchTerm?: string;
 onSearchChange?: (term: string) => void;
 onSearchSubmit?: (term: string) => void;
 onAddToCart?: () => void;
};

export default function ShopHeader({
 storeName,
 navAlignment = "center",
 navButtons = [],
 rightNavButtons = [],
 headerButtons = [],
 totalCartCount = 0,
 setIsCartOpen = () => {},
 searchTerm = "",
 onSearchChange = () => {},
 onSearchSubmit,
}: ShopHeaderProps) {
 const t = useTranslations("Storefront");
 const resolvedStoreName = storeName || t("storeWord");
 const alignmentClass =
 navAlignment === "left"
 ? "justify-start"
 : navAlignment === "right"
 ? "justify-end"
 : "justify-center";
 const visibleHeaderButtons = headerButtons.filter(
 (button) =>
 button.enabled &&
 button.label.trim() &&
 isSafeHeaderButtonHref(button.href),
 );
 const headerButtonClass =
 "inline-flex items-center gap-1.5 max-w-36 px-3 py-1.5 bg-surface text-ink-secondary dark:text-ink-secondary text-xs font-semibold hover:bg-violet-500/15 transition-colors";

 return (
 <header className="w-full bg-surface border-b border-line px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 transition-colors">
 <div className="text-base font-black tracking-wider text-ink">
 {resolvedStoreName}
 </div>

 <nav
 className={`flex items-center gap-6 flex-1 ${alignmentClass} text-xs font-semibold text-muted-ink dark:text-ink-secondary`}
 >
 {navButtons.map((btn) => (
 <span
 key={btn.id}
 className="cursor-pointer hover:text-ink dark:hover:text-ink transition-colors"
 >
 {btn.label}
 </span>
 ))}
 </nav>

 <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 sm:gap-3 w-full md:w-auto">
 <form
 className="relative w-36 sm:w-44"
 onSubmit={(event) => {
 event.preventDefault();
 onSearchSubmit?.(searchTerm);
 }}
 >
 <span className="absolute inset-y-0 start-2.5 flex items-center pointer-events-none text-muted-ink">
 <Search className="w-3.5 h-3.5" />
 </span>
 <input
 type="search"
 value={searchTerm}
 onChange={(e) => onSearchChange(e.target.value)}
 placeholder={t("searchProduct")}
 aria-label={t("searchProduct")}
 className="w-full border border-line-accent bg-canvas py-1.5 ps-8 pe-3 text-[11px] text-ink outline-none transition-colors focus:border-violet-400/60 focus:ring-1 focus:ring-violet-500/40"
 />
 </form>

 {rightNavButtons.map((btn) => (
 <Button
 key={btn.id}
 type="button"
 className="px-3 py-1.5 bg-surface text-ink-secondary dark:text-ink-secondary text-xs font-semibold cursor-pointer"
 >
 {btn.label}
 </Button>
 ))}

 {visibleHeaderButtons.map((button) => {
 const content = (
 <>
 {React.createElement(resolveStoreHeaderIcon(button.icon), {
 className: "w-3.5 h-3.5 shrink-0",
 })}
 <span className="truncate">{button.label}</span>
 </>
 );

 if (button.href.startsWith("#") || isExternalHeaderButtonHref(button.href)) {
 return (
 <a
 key={button.id}
 href={button.href}
 className={headerButtonClass}
 {...(isExternalHeaderButtonHref(button.href)
 ? { target: "_blank", rel: "noopener noreferrer" }
 : {})}
 >
 {content}
 </a>
 );
 }

 return (
 <BaseLink key={button.id} href={button.href} className={headerButtonClass}>
 {content}
 </BaseLink>
 );
 })}

 <Button
 type="button"
 onClick={() => setIsCartOpen(true)}
 aria-label={t("openCart")}
 className="relative p-2 bg-surface text-ink-secondary dark:text-ink-secondary cursor-pointer hover:bg-violet-500/15 transition-colors"
 >
 <ShoppingCart className="w-4 h-4" />
 {totalCartCount > 0 && (
 <span className="absolute -top-1.5 -right-1.5 bg-surface text-ink dark:bg-surface dark:text-ink text-[10px] font-bold w-4 h-4 flex items-center justify-center">
 {totalCartCount}
 </span>
 )}
 </Button>
 </div>
 </header>
 );
}
