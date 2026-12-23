"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Loader2, X } from "lucide-react";
import { cn } from "cn";
import {
 Sheet,
 SheetContent,
 SheetDescription,
 SheetHeader,
 SheetTitle,
} from "@/components/ui/sheet";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { Button } from "@/components/ui/button";
import { AllCategoriesIcon, iconForCategory } from "@/lib/category-icon";
import { categorySearchHref } from "@/lib/categories";
import { useCategories } from "@/lib/use-categories";
import { useCatalogLabel } from "@/lib/use-catalog-label";
import { isRtlLocale } from "@/i18n/locales";

type CategoriesSidePanelProps = {
 open: boolean;
 onOpenChange: (open: boolean) => void;
};

const CategoriesSidePanel = ({ open, onOpenChange }: CategoriesSidePanelProps) => {
 const tAside = useTranslations("HomePage.aside");
 const tHeader = useTranslations("HomePage.header");
 const locale = useLocale();
 const catalogLabel = useCatalogLabel();
 const { tree, loading } = useCategories({ enabled: open });
 const side = isRtlLocale(locale) ? "right" : "left";

 const parentIdsWithChildren = useMemo(
 () => tree.filter((node) => node.children.length > 0).map((node) => node.id),
 [tree],
 );

 const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

 useEffect(() => {
 if (!open) return;
 setExpandedIds(new Set(parentIdsWithChildren));
 }, [open, parentIdsWithChildren]);

 const toggleExpanded = (id: number) => {
 setExpandedIds((prev) => {
 const next = new Set(prev);
 if (next.has(id)) next.delete(id);
 else next.add(id);
 return next;
 });
 };

 const close = () => onOpenChange(false);

 return (
 <Sheet open={open} onOpenChange={onOpenChange}>
 <SheetContent
 id="aside-categories-panel"
 side={side}
 showCloseButton={false}
 className={cn(
 "w-full max-w-md gap-0 border-line-accent bg-canvas p-0 text-ink sm:max-w-md",
 "data-[side=left]:inset-s-0 data-[side=right]:inset-e-0",
 )}
 >
 <SheetHeader className="sticky top-0 z-10 flex-row items-start justify-between gap-3 border-b border-line-accent bg-canvas/95 px-4 py-4 backdrop-blur">
 <div className="min-w-0 space-y-1 pe-10">
 <SheetTitle className="text-base font-semibold text-ink">
 {tAside("Categories")}
 </SheetTitle>
 <SheetDescription className="text-xs leading-5 text-subtle dark:text-muted-ink">
 {tAside("categoriesPanelHint")}
 </SheetDescription>
 </div>
 <Button
 type="button"
 variant="ghost"
 size="icon-sm"
 className="absolute top-3 end-3 text-subtle hover:bg-raised hover:text-ink dark:text-muted-ink dark:hover:bg-raised dark:hover:text-ink"
 aria-label={tAside("closeCategories")}
 onClick={close}
 >
 <X className="size-4" aria-hidden />
 </Button>
 </SheetHeader>

 <div className="flex-1 overflow-y-auto px-3 py-3">
 {loading && tree.length === 0 ? (
 <div
 className="flex flex-col items-center justify-center gap-2 py-16 text-sm text-subtle dark:text-muted-ink"
 role="status"
 >
 <Loader2 className="size-5 animate-spin" aria-hidden />
 <span>{tHeader("loadingCategories")}</span>
 </div>
 ) : tree.length === 0 ? (
 <p className="px-2 py-10 text-center text-sm text-subtle dark:text-muted-ink">
 {tHeader("categoriesEmpty")}
 </p>
 ) : (
 <div className="flex flex-col gap-1.5">
 <BaseLink
 href="/search"
 onClick={close}
 className="flex min-h-12 items-center gap-3 border border-line-accent bg-surface/80 px-3 py-2.5 text-ink transition-colors hover:bg-violet-500/10"
 >
 <span className="flex size-10 shrink-0 items-center justify-center border border-line-accent bg-canvas text-accent-fg">
 <AllCategoriesIcon className="size-5" aria-hidden />
 </span>
 <span className="text-sm font-semibold">
 {tAside("allCategories")}
 </span>
 </BaseLink>

 {tree.map((category) => {
 const Icon = iconForCategory(category.slug, category.name);
 const hasChildren = category.children.length > 0;
 const expanded = expandedIds.has(category.id);
 const label = catalogLabel(category.name);

 return (
 <div
 key={`${category.id}-${category.slug}`}
 className="overflow-hidden border border-line-accent bg-surface/70"
 >
 <div className="flex items-stretch">
 <BaseLink
 href={categorySearchHref(category)}
 onClick={close}
 className="group flex min-h-12 flex-1 items-center gap-3 px-3 py-2.5 text-start transition-colors hover:bg-violet-500/10"
 >
 <span className="flex size-10 shrink-0 items-center justify-center border border-line-accent bg-canvas text-accent-fg transition-colors group-hover:border-violet-400/40">
 <Icon className="size-5" aria-hidden />
 </span>
 <span className="min-w-0 flex-1">
 <span className="block truncate text-sm font-semibold text-ink">
 {label}
 </span>
 {hasChildren ? (
 <span className="mt-0.5 block text-[11px] text-subtle dark:text-muted-ink">
 {tAside("subcategoryCount", {
 count: category.children.length,
 })}
 </span>
 ) : null}
 </span>
 </BaseLink>

 {hasChildren ? (
 <button
 type="button"
 className="flex w-11 shrink-0 items-center justify-center border-s border-line-accent text-muted-ink transition-colors hover:bg-violet-500/10 hover:text-ink"
 aria-expanded={expanded}
 aria-label={
 expanded
 ? tAside("collapseCategory")
 : tAside("expandCategory")
 }
 onClick={() => toggleExpanded(category.id)}
 >
 <ChevronDown
 className={cn(
 "size-4 transition-transform duration-200",
 expanded && "rotate-180",
 )}
 aria-hidden
 />
 </button>
 ) : null}
 </div>

 {hasChildren ? (
 <div
 className={cn(
 "grid transition-[grid-template-rows] duration-200 ease-out",
 expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
 )}
 >
 <ul className="min-h-0 overflow-hidden border-t border-line-accent">
 {category.children.map((child) => (
 <li key={`${child.id}-${child.slug}`}>
 <BaseLink
 href={categorySearchHref(child)}
 onClick={close}
 className="flex items-center gap-2.5 px-4 py-2.5 ps-14 text-sm text-muted-ink transition-colors hover:bg-violet-500/10 hover:text-ink"
 >
 <span
 className="size-1.5 shrink-0 bg-violet-400/70"
 aria-hidden
 />
 <span className="truncate">
 {catalogLabel(child.name)}
 </span>
 </BaseLink>
 </li>
 ))}
 </ul>
 </div>
 ) : null}
 </div>
 );
 })}
 </div>
 )}
 </div>
 </SheetContent>
 </Sheet>
 );
};

export default CategoriesSidePanel;
