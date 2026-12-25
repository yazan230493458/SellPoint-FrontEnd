"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Filter, RotateCcw, X } from "lucide-react";
import {
 Sheet,
 SheetContent,
 SheetDescription,
 SheetHeader,
 SheetTitle,
} from "@/components/ui/sheet";
import GreatInput from "@/app/[locale]/components/ui/GreatInput";
import { ProSelect } from "@/app/[locale]/components/ui/ProSelect";
import BaseButton from "@/app/[locale]/components/ui/BaseButton";
import { categoryOptions } from "@/data/CategoriesData";
import countriesData, { type Country } from "@/data/locationData";
import { formatPriceInput, parsePriceInput } from "@/lib/format-price";
import { useCatalogLabel } from "@/lib/use-catalog-label";
import type { SearchContentType, SearchSortValue } from "@/lib/global-search";

export type SearchFilterState = {
 type: SearchContentType;
 category: string;
 country: string;
 city: string;
 minPrice: string;
 maxPrice: string;
 sort: SearchSortValue;
};

type SearchFiltersProps = {
 query: string;
 values: SearchFilterState;
 filtersOpen: boolean;
 priceError: string;
 placement: "sidebar" | "toolbar" | "chips";
 onFiltersOpenChange: (open: boolean) => void;
 onChange: (patch: Partial<SearchFilterState>) => void;
 onClear: () => void;
 onClearQuery: () => void;
};

const countryOptions = Object.keys(countriesData).map((item) => ({
 value: item,
 items: [item],
}));

const SearchFilterFields = ({
 idPrefix,
 values,
 priceError,
 onChange,
}: {
 idPrefix: string;
 values: SearchFilterState;
 priceError: string;
 onChange: (patch: Partial<SearchFilterState>) => void;
}) => {
 const t = useTranslations("SearchPage");
 const showPrice = values.type !== "stores";
 const cityOptions = values.country
 ? (countriesData[values.country as Country]?.cities ?? []).map((item) => ({
 value: item,
 items: [item],
 }))
 : [];
 const typeOptions: Array<{ value: SearchContentType; label: string }> = [
 { value: "all", label: t("all") },
 { value: "ads", label: t("classifiedAds") },
 { value: "stores", label: t("stores") },
 { value: "requests", label: t("requestsOnly") },
 { value: "services", label: t("servicesOnly") },
 { value: "projects", label: t("projectsOnly") },
 ];
 const sortChoices = [
 { value: "newest" as const, label: t("newest") },
 ...(values.type === "stores"
 ? []
 : [
 { value: "price_asc" as const, label: values.type === "requests" || values.type === "projects" ? t("budgetLow") : t("priceLow") },
 { value: "price_desc" as const, label: values.type === "requests" || values.type === "projects" ? t("budgetHigh") : t("priceHigh") },
 { value: "views" as const, label: t("mostViewed") },
 ]),
 ];
 const selectedSortLabel =
 sortChoices.find((choice) => choice.value === values.sort)?.label ?? sortChoices[0]?.label ?? "";

 return (
 <div className="flex flex-col gap-5">
 <div className="flex flex-col gap-2">
 <p className="text-sm font-semibold">{t("listingType")}</p>
 <div className="grid grid-cols-2 gap-2">
 {typeOptions.map((option) => {
 const selected = values.type === option.value;
 return (
 <BaseButton
 key={option.value}
 type="button"
 variant="outline"
 aria-pressed={selected}
 className={`h-11 min-h-11 px-3 text-xs font-semibold ${
 selected
 ? "border-violet-400/40 bg-violet-600 text-white hover:bg-violet-500"
 : "border-line-accent bg-canvas text-ink-secondary hover:bg-violet-500/10 hover:text-ink"
 }`}
 onClick={() =>
 onChange({
 type: option.value,
 ...(option.value === "stores"
 ? { minPrice: "", maxPrice: "", sort: "newest" }
 : {}),
 })
 }
 >
 {option.label}
 </BaseButton>
 );
 })}
 </div>
 </div>

 {values.type !== "services" && values.type !== "projects" ? (
 <div className="flex flex-col gap-2">
 <label htmlFor={`${idPrefix}-category`} className="text-sm font-semibold">
 {t("category")}
 </label>
 <ProSelect
 id={`${idPrefix}-category`}
 value={values.category || null}
 onChange={(value) => onChange({ category: value ?? "" })}
 options={categoryOptions}
 placeholder={t("allCategories")}
 className="h-12 w-full border border-line-accent bg-canvas px-3"
 />
 </div>
 ) : null}

 {values.type !== "services" && values.type !== "projects" ? (
 <div className="flex flex-col gap-2">
 <label htmlFor={`${idPrefix}-country`} className="text-sm font-semibold">
 {t("location")}
 </label>
 <ProSelect
 id={`${idPrefix}-country`}
 value={values.country || null}
 onChange={(value) => onChange({ country: value ?? "", city: "" })}
 options={countryOptions}
 placeholder={t("allCountries")}
 className="h-12 w-full border border-line-accent bg-canvas px-3"
 />
 <ProSelect
 id={`${idPrefix}-city`}
 value={values.city || null}
 onChange={(value) => onChange({ city: value ?? "" })}
 options={cityOptions}
 placeholder={values.country ? t("allCities") : t("cityNeedsCountry")}
 disabled={!values.country}
 className="h-12 w-full border border-line-accent bg-canvas px-3"
 />
 </div>
 ) : null}

 {showPrice ? (
 <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
 <GreatInput
 id={`${idPrefix}-min-price`}
 label={values.type === "requests" || values.type === "projects" ? t("minBudget") : t("minPrice")}
 value={formatPriceInput(values.minPrice)}
 inputMode="decimal"
 leftIcon={null}
 error={priceError || undefined}
 onChange={(event) => onChange({ minPrice: parsePriceInput(event.target.value) })}
 />
 <GreatInput
 id={`${idPrefix}-max-price`}
 label={values.type === "requests" || values.type === "projects" ? t("maxBudget") : t("maxPrice")}
 value={formatPriceInput(values.maxPrice)}
 inputMode="decimal"
 leftIcon={null}
 error={priceError || undefined}
 onChange={(event) => onChange({ maxPrice: parsePriceInput(event.target.value) })}
 />
 </div>
 ) : null}

 <div className="flex flex-col gap-2">
 <label htmlFor={`${idPrefix}-sort`} className="text-sm font-semibold">
 {t("sort")}
 </label>
 <ProSelect
 id={`${idPrefix}-sort`}
 value={selectedSortLabel}
 onChange={(value) => {
 const next = sortChoices.find((choice) => choice.label === value)?.value ?? "newest";
 onChange({ sort: next });
 }}
 options={[{ value: "sort", items: sortChoices.map((choice) => choice.label) }]}
 placeholder={t("sort")}
 className="h-12 w-full border border-line-accent bg-canvas px-3"
 />
 </div>
 </div>
 );
};

const SearchFilters = ({
 query,
 values,
 filtersOpen,
 priceError,
 placement,
 onFiltersOpenChange,
 onChange,
 onClear,
 onClearQuery,
}: SearchFiltersProps) => {
 const t = useTranslations("SearchPage");
 const catalogLabel = useCatalogLabel();

 const chips = useMemo(() => {
 const next = [
 query
 ? { key: "q", label: t("chipSearch", { query }), clear: "query" as const }
 : null,
 values.type !== "all"
 ? {
 key: "type",
 label: t("chipType", {
 value:
 values.type === "ads"
 ? t("classifiedAds")
 : values.type === "stores"
 ? t("stores")
 : values.type === "services"
 ? t("servicesOnly")
 : values.type === "projects"
 ? t("projectsOnly")
 : t("requestsOnly"),
 }),
 clear: { type: "all" as const },
 }
 : null,
 values.category
 ? {
 key: "category",
 label: t("chipCategory", { value: catalogLabel(values.category) }),
 clear: { category: "" },
 }
 : null,
 values.country
 ? {
 key: "country",
 label: t("chipCountry", { value: values.country }),
 clear: { country: "", city: "" },
 }
 : null,
 values.city
 ? { key: "city", label: t("chipCity", { value: values.city }), clear: { city: "" } }
 : null,
 values.type !== "stores" && values.minPrice
 ? {
 key: "minPrice",
 label: t("chipMinPrice", { value: formatPriceInput(values.minPrice) }),
 clear: { minPrice: "" },
 }
 : null,
 values.type !== "stores" && values.maxPrice
 ? {
 key: "maxPrice",
 label: t("chipMaxPrice", { value: formatPriceInput(values.maxPrice) }),
 clear: { maxPrice: "" },
 }
 : null,
 ].filter((chip): chip is NonNullable<typeof chip> => Boolean(chip));
 return next;
 }, [catalogLabel, query, t, values]);

 const activeCount = chips.length;

 const chipRow =
 chips.length > 0 ? (
 <div className="flex flex-wrap items-center gap-2" aria-label={t("activeFilters")}>
 {chips.map((chip) => (
 <span
 key={chip.key}
 className="inline-flex items-center gap-1 border border-violet-500/30 bg-violet-500/10 py-1 ps-3 pe-1 text-xs font-semibold text-ink"
 >
 {chip.label}
 <BaseButton
 type="button"
 variant="ghost"
 className="size-7 min-h-7 px-0 text-subtle hover:text-ink"
 aria-label={t("removeFilter", { filter: chip.label })}
 onClick={() => {
 if (chip.clear === "query") onClearQuery();
 else onChange(chip.clear);
 }}
 >
 <X className="size-3.5" aria-hidden />
 </BaseButton>
 </span>
 ))}
 <BaseButton
 type="button"
 variant="ghost"
 className="h-8 min-h-8 px-2 text-xs text-subtle hover:text-ink"
 onClick={onClear}
 >
 <RotateCcw className="size-3.5" aria-hidden />
 {t("clearFilters")}
 </BaseButton>
 </div>
 ) : null;

 if (placement === "chips") return chipRow;

 if (placement === "sidebar") {
 return (
 <aside className="hidden w-full flex-col gap-5 border border-line-accent bg-surface/90 p-5 text-ink lg:sticky lg:top-28 lg:flex lg:w-80">
 <div className="flex items-center justify-between border-b border-line pb-4">
 <div className="flex items-center gap-2 text-base font-bold">
 <Filter className="size-4 text-subtle" aria-hidden />
 <span>{t("filters")}</span>
 </div>
 <BaseButton
 type="button"
 variant="ghost"
 className="h-9 min-h-9 px-2 text-xs text-subtle hover:text-ink"
 onClick={onClear}
 >
 <RotateCcw className="size-3.5" aria-hidden />
 {t("clearFilters")}
 </BaseButton>
 </div>
 <SearchFilterFields
 idPrefix="search"
 values={values}
 priceError={priceError}
 onChange={onChange}
 />
 </aside>
 );
 }

 return (
 <>
 <BaseButton
 type="button"
 variant="outline"
 aria-expanded={filtersOpen}
 className="h-12 border border-line-accent bg-surface px-4 text-sm text-ink hover:bg-violet-500/10 lg:hidden"
 onClick={() => onFiltersOpenChange(true)}
 >
 <Filter className="size-4" aria-hidden />
 {t("filters")}
 {activeCount > 0 ? (
 <span className="inline-flex min-w-5 items-center justify-center bg-violet-600 px-1.5 text-xs font-semibold text-white">
 {activeCount}
 </span>
 ) : null}
 </BaseButton>

 <Sheet open={filtersOpen} onOpenChange={onFiltersOpenChange}>
 <SheetContent
 side="bottom"
 showCloseButton={false}
 className="max-h-[85dvh] gap-0 border-line-accent bg-canvas p-0 text-ink"
 >
 <SheetHeader className="flex-row items-start justify-between gap-3 border-b border-line-accent px-4 py-4">
 <div className="min-w-0 space-y-1 pe-10">
 <SheetTitle className="text-base font-semibold text-ink">{t("filters")}</SheetTitle>
 <SheetDescription className="text-xs leading-5 text-subtle">
 {t("filtersHint")}
 </SheetDescription>
 </div>
 <BaseButton
 type="button"
 variant="ghost"
 className="absolute top-3 end-3 size-9 min-h-9 px-0 text-subtle hover:text-ink"
 aria-label={t("closeFilters")}
 onClick={() => onFiltersOpenChange(false)}
 >
 <X className="size-4" aria-hidden />
 </BaseButton>
 </SheetHeader>
 <div className="overflow-y-auto px-4 py-4">
 <SearchFilterFields
 idPrefix="search-mobile"
 values={values}
 priceError={priceError}
 onChange={onChange}
 />
 </div>
 <div className="flex gap-3 border-t border-line-accent px-4 py-4">
 <BaseButton
 type="button"
 variant="outline"
 className="h-11 flex-1 border border-line-accent px-4 text-sm"
 onClick={onClear}
 >
 {t("clearFilters")}
 </BaseButton>
 <BaseButton
 type="button"
 className="h-11 flex-1 bg-violet-600 px-4 text-sm font-semibold text-white hover:bg-violet-500"
 onClick={() => onFiltersOpenChange(false)}
 >
 {t("showResults")}
 </BaseButton>
 </div>
 </SheetContent>
 </Sheet>
 </>
 );
};

export default SearchFilters;
