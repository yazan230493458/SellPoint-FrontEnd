"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Filter, RotateCcw, Search, X } from "lucide-react";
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

export type RequestSortValue = "newest" | "oldest" | "budget_asc" | "budget_desc" | "views";

export type RequestFilterState = {
 q: string;
 category: string;
 country: string;
 city: string;
 minBudget: string;
 maxBudget: string;
 sort: RequestSortValue;
};

type RequestFiltersProps = {
 values: RequestFilterState;
 filtersOpen: boolean;
 budgetError: string;
 onFiltersOpenChange: (open: boolean) => void;
 onChange: (patch: Partial<RequestFilterState>) => void;
 onClear: () => void;
};

const subscribeMobile = (onStoreChange: () => void) => {
 const media = window.matchMedia("(max-width: 767px)");
 media.addEventListener("change", onStoreChange);
 return () => media.removeEventListener("change", onStoreChange);
};

const getMobileSnapshot = () => window.matchMedia("(max-width: 767px)").matches;
const getServerMobileSnapshot = () => false;

const countryOptions = Object.keys(countriesData).map((item) => ({
 value: item,
 items: [item],
}));

const RequestFilterFields = ({
 idPrefix,
 values,
 budgetError,
 onChange,
}: {
 idPrefix: string;
 values: RequestFilterState;
 budgetError: string;
 onChange: (patch: Partial<RequestFilterState>) => void;
}) => {
 const t = useTranslations("RequestsPage");
 const cityOptions = values.country
 ? (countriesData[values.country as Country]?.cities ?? []).map((item) => ({
 value: item,
 items: [item],
 }))
 : [];

 return (
 <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
 <div className="flex flex-col gap-2">
 <label htmlFor={`${idPrefix}-country`} className="text-sm font-semibold">
 {t("country")}
 </label>
 <ProSelect
 id={`${idPrefix}-country`}
 value={values.country || null}
 onChange={(value) => onChange({ country: value ?? "", city: "" })}
 options={countryOptions}
 placeholder={t("allCountries")}
 className="h-12 w-full border border-line-accent bg-canvas px-3"
 />
 </div>
 <div className="flex flex-col gap-2">
 <label htmlFor={`${idPrefix}-city`} className="text-sm font-semibold">
 {t("city")}
 </label>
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
 <GreatInput
 id={`${idPrefix}-min-budget`}
 label={t("minBudget")}
 value={formatPriceInput(values.minBudget)}
 inputMode="decimal"
 leftIcon={null}
 error={budgetError || undefined}
 onChange={(event) => onChange({ minBudget: parsePriceInput(event.target.value) })}
 />
 <GreatInput
 id={`${idPrefix}-max-budget`}
 label={t("maxBudget")}
 value={formatPriceInput(values.maxBudget)}
 inputMode="decimal"
 leftIcon={null}
 error={budgetError || undefined}
 onChange={(event) => onChange({ maxBudget: parsePriceInput(event.target.value) })}
 />
 </div>
 );
};

const RequestFilters = ({
 values,
 filtersOpen,
 budgetError,
 onFiltersOpenChange,
 onChange,
 onClear,
}: RequestFiltersProps) => {
 const t = useTranslations("RequestsPage");
 const catalogLabel = useCatalogLabel();
 const isMobile = useSyncExternalStore(subscribeMobile, getMobileSnapshot, getServerMobileSnapshot);

 const sortChoices = [
 { value: "newest" as const, label: t("sortNewest") },
 { value: "oldest" as const, label: t("sortOldest") },
 { value: "budget_asc" as const, label: t("sortBudgetAsc") },
 { value: "budget_desc" as const, label: t("sortBudgetDesc") },
 { value: "views" as const, label: t("sortViews") },
 ];
 const selectedSortLabel =
 sortChoices.find((choice) => choice.value === values.sort)?.label ?? sortChoices[0]?.label ?? "";

 const chips = [
 values.q.trim()
 ? { key: "q", label: t("chipSearch", { query: values.q.trim() }), clear: { q: "" } }
 : null,
 values.category
 ? {
 key: "category",
 label: t("chipCategory", { value: catalogLabel(values.category) }),
 clear: { category: "" },
 }
 : null,
 values.country
 ? { key: "country", label: t("chipCountry", { value: values.country }), clear: { country: "", city: "" } }
 : null,
 values.city ? { key: "city", label: t("chipCity", { value: values.city }), clear: { city: "" } } : null,
 values.minBudget
 ? {
 key: "minBudget",
 label: t("chipMinBudget", { value: formatPriceInput(values.minBudget) }),
 clear: { minBudget: "" },
 }
 : null,
 values.maxBudget
 ? {
 key: "maxBudget",
 label: t("chipMaxBudget", { value: formatPriceInput(values.maxBudget) }),
 clear: { maxBudget: "" },
 }
 : null,
 ].filter((chip): chip is NonNullable<typeof chip> => Boolean(chip));

 const activeCount = chips.length;

 return (
 <div className="flex flex-col gap-3">
 <div className="border border-line-accent bg-surface p-4 sm:p-5">
 <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
 <div className="min-w-0 flex-1">
 <GreatInput
 id="requests-search"
 label={t("search")}
 value={values.q}
 maxLength={120}
 leftIcon={<Search className="size-4" aria-hidden />}
 onChange={(event) => onChange({ q: event.target.value })}
 />
 </div>
 <div className="flex flex-col gap-2 lg:w-56">
 <label htmlFor="requests-sort" className="text-sm font-semibold">
 {t("sort")}
 </label>
 <ProSelect
 id="requests-sort"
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
 <BaseButton
 type="button"
 variant="outline"
 aria-expanded={filtersOpen}
 aria-controls="requests-filter-panel"
 className="h-12 border border-line-accent bg-canvas px-4 text-sm text-ink hover:bg-violet-500/10"
 onClick={() => onFiltersOpenChange(!filtersOpen)}
 >
 <Filter className="size-4" aria-hidden />
 {t("filters")}
 {activeCount > 0 ? (
 <span className="inline-flex min-w-5 items-center justify-center bg-violet-600 px-1.5 text-xs font-semibold text-white">
 {activeCount}
 </span>
 ) : null}
 </BaseButton>
 </div>

 {!isMobile && filtersOpen ? (
 <div id="requests-filter-panel" className="mt-4 border-t border-line pt-4">
 <RequestFilterFields
 idPrefix="requests"
 values={values}
 budgetError={budgetError}
 onChange={onChange}
 />
 </div>
 ) : null}
 </div>

 {chips.length > 0 ? (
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
 onClick={() => onChange(chip.clear)}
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
 ) : null}

 <Sheet open={isMobile && filtersOpen} onOpenChange={onFiltersOpenChange}>
 <SheetContent
 side="bottom"
 showCloseButton={false}
 className="max-h-[85dvh] gap-0 border-line-accent bg-canvas p-0 text-ink"
 >
 <SheetHeader className="flex-row items-start justify-between gap-3 border-b border-line-accent px-4 py-4">
 <div className="min-w-0 space-y-1 pe-10">
 <SheetTitle className="text-base font-semibold text-ink">{t("filtersTitle")}</SheetTitle>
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
 <RequestFilterFields
 idPrefix="requests-mobile"
 values={values}
 budgetError={budgetError}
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
 </div>
 );
};

export default RequestFilters;
