"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ImagePlus, MapPin, Tag, Wallet } from "lucide-react";
import GreatInput from "@/app/[locale]/components/ui/GreatInput";
import NoteInput from "@/app/[locale]/components/ui/NoteInput";
import { ProSelect } from "@/app/[locale]/components/ui/ProSelect";
import BaseButton from "@/app/[locale]/components/ui/BaseButton";
import Checkbox from "@/app/[locale]/components/ui/Checkbox";
import { categoryOptions } from "@/data/CategoriesData";
import countriesData, { type Country } from "@/data/locationData";
import { formatPriceInput, parsePriceInput } from "@/lib/format-price";
import { REQUEST_CURRENCIES } from "@/lib/requests";

export type RequestFormValues = {
 title: string;
 description: string;
 requirements: string;
 category: string;
 selectedCountry: string;
 selectedCity: string;
 budgetMin: string;
 budgetMax: string;
 currency: string;
 acceptTerms: boolean;
};

type FieldErrors = Partial<Record<keyof RequestFormValues, string>>;

type RequestFormProps = {
 values: RequestFormValues;
 onChange: (values: RequestFormValues) => void;
 onSubmit: (values: RequestFormValues) => void;
 submitting: boolean;
 submitLabel: string;
 submittingLabel?: string;
 showTerms?: boolean;
 attachmentsSlot?: ReactNode;
};

const MAX_BUDGET = 1_000_000_000;

const RequestForm = ({
 values,
 onChange,
 onSubmit,
 submitting,
 submitLabel,
 submittingLabel,
 showTerms = true,
 attachmentsSlot,
}: RequestFormProps) => {
 const t = useTranslations("CreateRequestPage");
 const [errors, setErrors] = useState<FieldErrors>({});
 const [formError, setFormError] = useState("");

 const countryOptions = useMemo(
 () =>
 Object.keys(countriesData).map((country) => ({
 value: country,
 items: [country],
 })),
 [],
 );
 const cityOptions = useMemo(() => {
 if (!values.selectedCountry) return [];
 const cities = countriesData[values.selectedCountry as Country]?.cities ?? [];
 return cities.map((city) => ({ value: city, items: [city] }));
 }, [values.selectedCountry]);

 const setField = <K extends keyof RequestFormValues>(key: K, value: RequestFormValues[K]) => {
 onChange({ ...values, [key]: value });
 if (errors[key]) {
 setErrors((current) => ({ ...current, [key]: undefined }));
 }
 };

 const committedValue = (field: string, fallback: string) => {
 if (fallback) return fallback;
 const hidden = document.querySelector<HTMLInputElement>(
 `[data-request-field="${field}"] input[type="hidden"]`,
 );
 return hidden?.value?.trim() ?? "";
 };

 const handleSubmit = () => {
 if (submitting) return;

 const category = committedValue("category", values.category);
 const selectedCountry = committedValue("country", values.selectedCountry);
 const selectedCity = committedValue("city", values.selectedCity);
 const currency = committedValue("currency", values.currency) || "SAR";
 const nextValues = { ...values, category, selectedCountry, selectedCity, currency };
 if (
 category !== values.category ||
 selectedCountry !== values.selectedCountry ||
 selectedCity !== values.selectedCity ||
 currency !== values.currency
 ) {
 onChange(nextValues);
 }

 const nextErrors: FieldErrors = {};
 const title = values.title.trim();
 const description = values.description.trim();
 const requirements = values.requirements.trim();

 if (!title) nextErrors.title = t("titleRequiredMessage");
 else if (title.length < 3 || title.length > 120) nextErrors.title = t("titleInvalid");
 if (!description) nextErrors.description = t("descriptionRequiredMessage");
 else if (description.length < 10 || description.length > 2000) {
 nextErrors.description = t("descriptionInvalid");
 }
 if (requirements.length > 2000) nextErrors.requirements = t("requirementsInvalid");
 if (!category) nextErrors.category = t("categoryRequiredMessage");
 if (!selectedCountry) nextErrors.selectedCountry = t("countryRequiredMessage");
 if (!selectedCity) nextErrors.selectedCity = t("cityRequiredMessage");

 const minRaw = parsePriceInput(String(values.budgetMin ?? ""));
 const maxRaw = parsePriceInput(String(values.budgetMax ?? ""));
 const min = Number(minRaw);
 const max = Number(maxRaw);
 if (!minRaw) nextErrors.budgetMin = t("budgetMinRequiredMessage");
 else if (!Number.isFinite(min) || min < 0 || min > MAX_BUDGET) nextErrors.budgetMin = t("budgetInvalid");
 if (!maxRaw) nextErrors.budgetMax = t("budgetMaxRequiredMessage");
 else if (!Number.isFinite(max) || max < 0 || max > MAX_BUDGET) nextErrors.budgetMax = t("budgetInvalid");
 if (!nextErrors.budgetMin && !nextErrors.budgetMax && min > max) {
 nextErrors.budgetMin = t("budgetOrderInvalid");
 nextErrors.budgetMax = t("budgetOrderInvalid");
 }
 if (!REQUEST_CURRENCIES.includes(currency as (typeof REQUEST_CURRENCIES)[number])) {
 nextErrors.currency = t("currencyRequired");
 }
 if (showTerms && !values.acceptTerms) nextErrors.acceptTerms = t("termsRequired");

 if (Object.keys(nextErrors).length > 0) {
 setErrors(nextErrors);
 setFormError(t("formInvalid"));
 return;
 }

 setErrors({});
 setFormError("");
 onSubmit(nextValues);
 };

 return (
 <form
 className="flex flex-col gap-5"
 onSubmit={(event) => {
 event.preventDefault();
 handleSubmit();
 }}
 noValidate
 >
 <section className="border border-line-accent bg-surface p-4 sm:p-5">
 <div className="mb-4">
 <h2 className="text-lg font-bold tracking-tight">{t("detailsSection")}</h2>
 <p className="mt-1 text-sm text-subtle">{t("detailsSectionHint")}</p>
 </div>
 <div className="flex flex-col gap-4">
 <GreatInput
 id="request-title"
 label={t("titleRequired")}
 value={values.title}
 onChange={(event) => setField("title", event.target.value)}
 maxLength={120}
 disabled={submitting}
 error={errors.title}
 helperText={errors.title ? undefined : t("titleHint")}
 leftIcon={null}
 />
 <NoteInput
 id="request-description"
 label={t("descriptionRequired")}
 value={values.description}
 onChange={(event) => setField("description", event.target.value)}
 maxLength={2000}
 disabled={submitting}
 helperText={errors.description ? undefined : t("descriptionHint")}
 className={`min-h-32 border bg-canvas ${errors.description ? "border-red-500" : "border-line-accent"}`}
 />
 {errors.description ? (
 <p className="-mt-2 text-xs font-medium text-red-500" role="alert">
 {errors.description}
 </p>
 ) : null}
 <NoteInput
 id="request-requirements"
 label={t("requirementsOptional")}
 value={values.requirements}
 onChange={(event) => setField("requirements", event.target.value)}
 maxLength={2000}
 disabled={submitting}
 helperText={errors.requirements ? undefined : t("requirementsHint")}
 className={`min-h-24 border bg-canvas ${errors.requirements ? "border-red-500" : "border-line-accent"}`}
 />
 {errors.requirements ? (
 <p className="-mt-2 text-xs font-medium text-red-500" role="alert">
 {errors.requirements}
 </p>
 ) : null}
 </div>
 </section>

 <section className="border border-line-accent bg-surface p-4 sm:p-5">
 <div className="mb-4">
 <h2 className="text-lg font-bold tracking-tight">{t("classificationSection")}</h2>
 <p className="mt-1 text-sm text-subtle">{t("classificationSectionHint")}</p>
 </div>
 <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
 <div className="flex flex-col gap-2 md:col-span-2">
 <label htmlFor="request-category" className="flex items-center gap-2 text-sm font-semibold">
 <Tag className="size-4 text-subtle" aria-hidden />
 {t("categoryRequired")}
 </label>
 <div data-request-field="category">
 <ProSelect
 id="request-category"
 value={values.category || null}
 onChange={(value) => setField("category", value ?? "")}
 options={categoryOptions}
 placeholder={t("categoryPlaceholder")}
 disabled={submitting}
 className="h-12 w-full border border-line-accent bg-canvas px-3"
 />
 </div>
 {errors.category ? (
 <p className="text-xs font-medium text-red-500" role="alert">
 {errors.category}
 </p>
 ) : (
 <p className="text-xs text-subtle">{t("categoryHint")}</p>
 )}
 </div>
 <div className="flex flex-col gap-2">
 <label htmlFor="request-country" className="flex items-center gap-2 text-sm font-semibold">
 <MapPin className="size-4 text-subtle" aria-hidden />
 {t("countryRequired")}
 </label>
 <div data-request-field="country">
 <ProSelect
 id="request-country"
 value={values.selectedCountry || null}
 onChange={(value) => {
 onChange({ ...values, selectedCountry: value ?? "", selectedCity: "" });
 setErrors((current) => ({
 ...current,
 selectedCountry: undefined,
 selectedCity: undefined,
 }));
 }}
 options={countryOptions}
 placeholder={t("countryPlaceholder")}
 disabled={submitting}
 className="h-12 w-full border border-line-accent bg-canvas px-3"
 />
 </div>
 {errors.selectedCountry ? (
 <p className="text-xs font-medium text-red-500" role="alert">
 {errors.selectedCountry}
 </p>
 ) : null}
 </div>
 <div className="flex flex-col gap-2">
 <label htmlFor="request-city" className="text-sm font-semibold">
 {t("cityRequired")}
 </label>
 <div data-request-field="city">
 <ProSelect
 id="request-city"
 value={values.selectedCity || null}
 onChange={(value) => setField("selectedCity", value ?? "")}
 options={cityOptions}
 placeholder={values.selectedCountry ? t("cityPlaceholder") : t("cityNeedsCountry")}
 disabled={submitting || !values.selectedCountry}
 className="h-12 w-full border border-line-accent bg-canvas px-3"
 />
 </div>
 {errors.selectedCity ? (
 <p className="text-xs font-medium text-red-500" role="alert">
 {errors.selectedCity}
 </p>
 ) : null}
 </div>
 </div>
 </section>

 <section className="border border-line-accent bg-surface p-4 sm:p-5">
 <div className="mb-4">
 <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
 <Wallet className="size-4 text-subtle" aria-hidden />
 {t("budgetSection")}
 </h2>
 <p className="mt-1 text-sm text-subtle">{t("budgetSectionHint")}</p>
 </div>
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
 <GreatInput
 id="request-budget-min"
 label={t("budgetMinRequired")}
 value={formatPriceInput(values.budgetMin)}
 onChange={(event) => setField("budgetMin", parsePriceInput(event.target.value))}
 inputMode="decimal"
 disabled={submitting}
 error={errors.budgetMin}
 leftIcon={null}
 />
 <GreatInput
 id="request-budget-max"
 label={t("budgetMaxRequired")}
 value={formatPriceInput(values.budgetMax)}
 onChange={(event) => setField("budgetMax", parsePriceInput(event.target.value))}
 inputMode="decimal"
 disabled={submitting}
 error={errors.budgetMax}
 leftIcon={null}
 />
 <div className="flex flex-col gap-2">
 <label htmlFor="request-currency" className="text-sm font-semibold">
 {t("currencyRequired")}
 </label>
 <div data-request-field="currency">
 <ProSelect
 id="request-currency"
 value={values.currency || "SAR"}
 onChange={(value) => setField("currency", value ?? "SAR")}
 options={REQUEST_CURRENCIES.map((currency) => ({ value: currency, items: [currency] }))}
 placeholder={t("currency")}
 disabled={submitting}
 className="h-12 w-full border border-line-accent bg-canvas px-3"
 />
 </div>
 {errors.currency ? (
 <p className="text-xs font-medium text-red-500" role="alert">
 {errors.currency}
 </p>
 ) : null}
 </div>
 </div>
 </section>

 {attachmentsSlot ? (
 <section className="border border-line-accent bg-surface p-4 sm:p-5">
 <div className="mb-4">
 <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
 <ImagePlus className="size-4 text-subtle" aria-hidden />
 {t("attachmentsOptional")}
 </h2>
 <p className="mt-1 text-sm text-subtle">{t("attachmentsHint")}</p>
 </div>
 {attachmentsSlot}
 </section>
 ) : null}

 {showTerms ? (
 <div>
 <Checkbox
 id="request-accept-terms"
 label={t("acceptTerms")}
 checked={values.acceptTerms}
 onChange={(checked) => setField("acceptTerms", checked)}
 disabled={submitting}
 />
 {errors.acceptTerms ? (
 <p className="mt-2 text-xs font-medium text-red-500" role="alert">
 {errors.acceptTerms}
 </p>
 ) : null}
 </div>
 ) : null}

 {formError ? (
 <p className="border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500" role="alert">
 {formError}
 </p>
 ) : null}

 <BaseButton
 type="submit"
 loading={submitting}
 disabled={submitting}
 className="h-12 bg-violet-600 px-5 text-sm font-semibold text-white hover:bg-violet-500"
 >
 {submitting ? submittingLabel || submitLabel : submitLabel}
 </BaseButton>
 </form>
 );
};

export default RequestForm;
