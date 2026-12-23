"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { ChevronRight, Loader2 } from "lucide-react";
import { cn } from "cn";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import BaseButton from "@/app/[locale]/components/ui/BaseButton";
import {
 AllCategoriesIcon,
 iconForCategory,
} from "@/lib/category-icon";
import { categorySearchHref } from "@/lib/categories";
import { useCategories } from "@/lib/use-categories";
import { useCatalogLabel } from "@/lib/use-catalog-label";

type CategoriesMenuProps = {
 enabled?: boolean;
 compact?: boolean;
 onNavigate?: () => void;
 className?: string;
};

const CategoriesMenu = ({
 enabled = true,
 compact = false,
 onNavigate,
 className,
}: CategoriesMenuProps) => {
 const t = useTranslations("HomePage.header");
 const catalogLabel = useCatalogLabel();
 const { tree, loading, error, reload } = useCategories({ enabled });

 if (loading && tree.length === 0) {
 return (
 <div
 className={cn(
 "flex flex-col items-center justify-center gap-2 py-8 text-sm text-muted-ink",
 className,
 )}
 role="status"
 >
 <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
 <span>{t("loadingCategories")}</span>
 </div>
 );
 }

 if (tree.length === 0) {
 return (
 <div
 className={cn(
 "px-3 py-8 text-center text-sm text-muted-ink",
 className,
 )}
 >
 {t("categoriesEmpty")}
 </div>
 );
 }

 return (
 <div className={cn("flex flex-col gap-3", className)}>
 {error ? (
 <div
 className="flex flex-wrap items-center justify-between gap-2 border border-line-accent bg-surface/80 px-3 py-2"
 role="alert"
 >
 <p className="text-sm text-ink-secondary">{t("categoriesError")}</p>
 <BaseButton
 type="button"
 variant="outline"
 className="h-9 min-h-9 px-3 text-xs"
 onClick={() => {
 void reload();
 }}
 >
 {t("retryCategories")}
 </BaseButton>
 </div>
 ) : null}

 <BaseLink
 href="/search"
 onClick={onNavigate}
 className={cn(
 "flex items-center gap-3 border border-line-accent bg-surface/80 p-2.5 text-ink transition-colors duration-150 hover:border-violet-400/40 hover:bg-violet-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
 compact && "min-h-11",
 )}
 >
 <div className="flex size-10 shrink-0 items-center justify-center border border-line-accent bg-canvas text-accent-fg">
 <AllCategoriesIcon className="size-5" aria-hidden />
 </div>
 <span className="text-sm font-semibold">{t("categoriesList.all")}</span>
 <ChevronRight
 className="ms-auto size-4 shrink-0 text-muted-ink rtl:rotate-180"
 aria-hidden
 />
 </BaseLink>

 <div
 className={cn(
 compact
 ? "flex flex-col gap-1"
 : "grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3",
 )}
 >
 {tree.map((category) => {
 const Icon = iconForCategory(category.slug, category.name);
 const label = catalogLabel(category.name);
 return (
 <div
 key={`${category.id}-${category.slug}`}
 className={cn(
 "border border-line-accent bg-canvas/40 p-1.5 transition-colors duration-150",
 !compact && "hover:border-violet-400/30 hover:bg-surface/70",
 )}
 >
 <BaseLink
 href={categorySearchHref(category)}
 onClick={onNavigate}
 className={cn(
 "group flex w-full items-start gap-3 p-2 text-start transition-colors duration-150 hover:bg-violet-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
 compact && "min-h-11 items-center",
 )}
 >
 <div className="flex size-10 shrink-0 items-center justify-center border border-line-accent bg-canvas text-accent-fg transition-colors duration-150 group-hover:border-violet-400/40 group-hover:bg-violet-600 group-hover:text-white">
 <Icon className="size-5" aria-hidden />
 </div>
 <span className="min-w-0 flex-1">
 <span className="block text-sm font-semibold leading-snug text-ink">
 {label}
 </span>
 {category.description ? (
 <span className="mt-0.5 block text-xs leading-5 text-muted-ink">
 {category.description}
 </span>
 ) : null}
 </span>
 </BaseLink>

 {category.children.length > 0 ? (
 <ul
 className={cn(
 "mt-1 flex flex-col gap-0.5",
 compact ? "ps-4" : "ps-3",
 )}
 >
 {category.children.map((child) => (
 <li key={`${child.id}-${child.slug}`}>
 <BaseLink
 href={categorySearchHref(child)}
 onClick={onNavigate}
 className="flex min-h-8 items-start gap-2 px-2.5 py-1.5 text-sm font-medium leading-snug text-muted-ink transition-colors duration-150 hover:bg-violet-500/10 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
 >
 <span
 className="mt-1.5 size-1.5 shrink-0 bg-violet-400/70"
 aria-hidden
 />
 <span className="min-w-0">{catalogLabel(child.name)}</span>
 </BaseLink>
 </li>
 ))}
 </ul>
 ) : null}
 </div>
 );
 })}
 </div>
 </div>
 );
};

export default CategoriesMenu;
