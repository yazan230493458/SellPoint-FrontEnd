"use client";

import { useTranslations } from "next-intl";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { createBorder } from "@/lib/border";
import {
 Car,
 Smartphone,
 Home,
 Laptop,
 Shirt,
 Briefcase,
 Wrench,
 Armchair,
 LucideIcon,
} from "lucide-react";

interface CategoryItem {
 key: string;
 query: string;
 icon: LucideIcon;
}

const categories: CategoryItem[] = [
 { key: "cars", query: "cars", icon: Car },
 { key: "phones", query: "phones", icon: Smartphone },
 { key: "realEstate", query: "real-estate", icon: Home },
 { key: "electronics", query: "electronics", icon: Laptop },
 { key: "fashion", query: "fashion", icon: Shirt },
 { key: "jobs", query: "jobs", icon: Briefcase },
 { key: "services", query: "services", icon: Wrench },
 { key: "furniture", query: "furniture", icon: Armchair },
] as const;

const CategorySection = () => {
 const t = useTranslations("HomePage");

 return (
 <section className="w-full space-y-6">
 <div className="space-y-2 text-center sm:text-start">
 <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
 {t("home.categoriesTitle")}
 </h2>
 <p className="max-w-2xl text-sm leading-7 text-muted-ink">
 {t("home.categoriesDescription")}
 </p>
 </div>

 <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
 {categories.map(({ key, query, icon: Icon }) => (
 <div key={key} className="min-w-0">
 {createBorder(
 <BaseLink
 href={`/search?q=${encodeURIComponent(query)}`}
 className="group flex h-full min-h-28 flex-col items-center justify-center gap-3 bg-canvas p-4 text-center transition-colors duration-150 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 sm:min-h-32 sm:p-5"
 >
 <div className="flex size-11 items-center justify-center border border-line-accent bg-violet-500/10 text-accent-fg transition-colors duration-150 group-hover:border-violet-400/40 group-hover:bg-violet-600 group-hover:text-white">
 <Icon className="size-5" aria-hidden />
 </div>

 <span className="text-sm font-medium leading-5 text-ink">
 {t(`searchCategories.${key}`)}
 </span>
 </BaseLink>,
 )}
 </div>
 ))}
 </div>
 </section>
 );
};

export default CategorySection;
