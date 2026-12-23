"use client";

import React, { useEffect, useMemo, useState } from "react";
import Header from "@/app/[locale]/components/main/Header";
import Button from "@/app/[locale]/components/ui/Button";
import {
 Check,
 Zap,
 Sparkles,
 Crown,
 ArrowRight,
 Star,
 HelpCircle,
 Building2,
 Loader2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import BaseLink from "../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { formatMoney } from "@/lib/format-price";
import { features } from "@/app/[locale]/features";
import {
 type BillingCycle,
 type CatalogPlan,
 findFreePlan,
 findPaidPlan,
 paidPlansForCycle,
} from "@/lib/subscription-plans";

const PlansPage = () => {
 const t = useTranslations("PlansPage");
 const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
 const [plans, setPlans] = useState<CatalogPlan[]>([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");

 useEffect(() => {
 let cancelled = false;
 setLoading(true);
 setError("");
 void apiRequest<{ plans: CatalogPlan[] }>("/api/plans")
 .then((result) => {
 if (cancelled) return;
 setPlans(Array.isArray(result.plans) ? result.plans : []);
 })
 .catch(() => {
 if (cancelled) return;
 setPlans([]);
 setError(t("loadError"));
 })
 .finally(() => {
 if (!cancelled) setLoading(false);
 });
 return () => {
 cancelled = true;
 };
 }, [t]);

 const freePlan = useMemo(() => findFreePlan(plans), [plans]);
 const premiumPlan = useMemo(
 () => findPaidPlan(plans, "Premium", billingCycle),
 [plans, billingCycle],
 );
 const businessPlan = useMemo(
 () => findPaidPlan(plans, "Business", billingCycle),
 [plans, billingCycle],
 );
 const paidPlans = useMemo(
 () => paidPlansForCycle(plans, billingCycle),
 [plans, billingCycle],
 );

 const freeFeatures = [
 t("freeFeature1"),
 t("freeFeature2"),
 t("freeFeatureProducts"),
 t("freeFeature3"),
 t("freeFeatureImages"),
 t("freeFeatureFavorites"),
 ];
 const premiumList = [
 t("premiumFeature1"),
 t("premiumFeature2"),
 t("premiumFeatureOffers"),
 t("premiumFeatureStore"),
 t("premiumFeatureProducts"),
 t("premiumFeatureAnalytics"),
 t("premiumFeatureViews"),
 t("premiumFeatureBadge"),
 t("premiumFeatureBoostPriority"),
 ];
 const businessList = [
 t("businessFeature1"),
 t("businessFeature2"),
 t("businessFeature3"),
 t("businessFeature4"),
 t("businessFeature5"),
 t("businessFeature6"),
 t("businessFeatureOffers"),
 t("businessFeatureAnalytics"),
 t("businessFeatureOrders"),
 t("businessFeatureProductAnalytics"),
 t("businessFeatureBadge"),
 ];

 const freePrice = freePlan
 ? formatMoney(freePlan.price, freePlan.currency)
 : formatMoney(0);

 return (
 <>
 <Header />

 <main className="min-h-dvh pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto text-ink transition-colors duration-200">
 <div className="flex flex-col items-center text-center gap-4 max-w-3xl mx-auto mb-12">
 <div className="inline-flex items-center gap-2 border border-line-accent bg-violet-500/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-accent-fg">
 <Sparkles className="w-3.5 h-3.5" />
 <span>{t("badge")}</span>
 </div>

 <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
 {t("title")}
 </h1>

 <p className="text-sm sm:text-base text-subtle dark:text-muted-ink leading-relaxed max-w-xl">
 {features.stores ? t("subtitle") : t("subtitleAdsOnly")}
 </p>

 <div className="flex items-center gap-3 p-1.5 bg-surface/80 border border-line-accent mt-4">
 <Button
 type="button"
 onClick={() => setBillingCycle("monthly")}
 className={`px-5 py-2 text-xs sm:text-sm font-bold transition-colors duration-150 ${
 billingCycle === "monthly"
 ? "bg-violet-600 text-white shadow-[0_0_18px_rgba(124,58,237,0.28)]"
 : "text-muted-ink hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 {t("monthly")}
 </Button>
 <Button
 type="button"
 onClick={() => setBillingCycle("yearly")}
 className={`px-5 py-2 text-xs sm:text-sm font-bold transition-colors duration-150 flex items-center gap-1.5 ${
 billingCycle === "yearly"
 ? "bg-violet-600 text-white shadow-[0_0_18px_rgba(124,58,237,0.28)]"
 : "text-muted-ink hover:bg-violet-500/10 hover:text-ink"
 }`}
 >
 <span>{t("yearly")}</span>
 <span className="px-2 py-0.5 text-[10px] bg-emerald-500/10 text-success-fg dark:text-emerald-400 border border-emerald-500/20 font-extrabold">
 {t("saveDiscount")}
 </span>
 </Button>
 </div>
 </div>

 {loading ? (
 <div className="flex items-center justify-center gap-2 py-24 text-sm text-subtle">
 <Loader2 className="h-5 w-5 animate-spin" />
 <span>{t("loading")}</span>
 </div>
 ) : error ? (
 <div
 className="mx-auto max-w-xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-300"
 role="alert"
 >
 {error}
 </div>
 ) : (
 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
 <div className="relative flex flex-col justify-between border border-line bg-surface/70 p-6 shadow-sm transition-colors duration-200 hover:border-violet-400/30 sm:p-8">
 <div className="flex flex-col gap-6">
 <div className="flex items-center gap-2.5">
 <div className="p-2.5 bg-raised dark:bg-raised text-ink-secondary dark:text-ink-secondary">
 <Zap className="w-5 h-5" />
 </div>
 <div>
 <h2 className="text-xl font-bold">{t("freeTitle")}</h2>
 <p className="text-xs text-subtle dark:text-muted-ink">
 {t("freeSubtitle")}
 </p>
 </div>
 </div>

 <div className="flex items-baseline gap-1 my-2">
 <span className="text-4xl sm:text-5xl font-extrabold tracking-tight">
 {freePrice}
 </span>
 <span className="text-xs text-subtle dark:text-muted-ink font-medium">
 / {t("forever")}
 </span>
 </div>

 <div className="h-px w-full bg-raised dark:bg-raised" />

 <ul className="flex flex-col gap-3.5 my-2">
 {freeFeatures.map((feature, idx) => (
 <li
 key={idx}
 className="flex items-center gap-3 text-xs sm:text-sm font-medium text-ink-secondary dark:text-ink-secondary"
 >
 <div className="p-1 bg-raised dark:bg-raised text-ink-secondary dark:text-ink-secondary shrink-0">
 <Check className="w-3.5 h-3.5" />
 </div>
 <span>{feature}</span>
 </li>
 ))}
 </ul>
 </div>

 <Button
 type="button"
 className="mt-8 h-12 w-full border border-line bg-raised text-sm font-bold text-ink transition-colors hover:bg-raised"
 >
 {t("currentPlan")}
 </Button>
 </div>

 <div className="relative flex flex-col justify-between border border-violet-400/50 bg-surface p-6 shadow-[0_0_28px_rgba(124,58,237,0.18)] transition-shadow duration-200 hover:shadow-[0_0_36px_rgba(124,58,237,0.26)] sm:p-8">
 <div className="absolute -top-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 bg-violet-600 px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-[0_0_18px_rgba(124,58,237,0.28)]">
 <Crown className="w-3.5 h-3.5" />
 <span>{t("mostPopular")}</span>
 </div>

 <div className="flex flex-col gap-6">
 <div className="flex items-center gap-2.5 mt-2">
 <div className="border border-line-accent bg-violet-500/10 p-2.5 text-accent-fg">
 <Crown className="w-5 h-5" />
 </div>
 <div>
 <h2 className="text-xl font-bold flex items-center gap-1.5">
 <span>{t("premiumTitle")}</span>
 <Star className="h-4 w-4 fill-violet-400 text-violet-400" />
 </h2>
 <p className="text-xs text-subtle dark:text-muted-ink">
 {t("premiumSubtitle")}
 </p>
 </div>
 </div>

 <div className="flex items-baseline gap-1 my-2">
 <span className="whitespace-nowrap text-4xl font-extrabold tracking-tight text-accent-fg sm:text-5xl">
 {premiumPlan
 ? formatMoney(premiumPlan.price, premiumPlan.currency)
 : "—"}
 </span>
 <span className="text-xs text-subtle dark:text-muted-ink font-medium">
 / {billingCycle === "monthly" ? t("month") : t("year")}
 </span>
 </div>

 <div className="h-px w-full bg-raised dark:bg-raised" />

 <ul className="flex flex-col gap-3.5 my-2">
 {premiumList.map((feature, idx) => (
 <li
 key={idx}
 className="flex items-center gap-3 text-xs sm:text-sm font-medium text-ink-secondary dark:text-ink-secondary"
 >
 <div className="shrink-0 border border-line-accent bg-violet-500/10 p-1 text-accent-fg">
 <Check className="w-3.5 h-3.5" />
 </div>
 <span>{feature}</span>
 </li>
 ))}
 </ul>
 </div>

 <BaseLink
 href={
 premiumPlan
 ? `/plans/payment?planId=${premiumPlan.id}&cycle=${billingCycle}`
 : "/plans/payment"
 }
 className="group mt-8 flex h-12 w-full items-center justify-center gap-2 bg-violet-600 text-sm font-bold text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] transition-colors hover:bg-violet-500"
 >
 <span>{t("upgradePremium")}</span>
 <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
 </BaseLink>
 </div>

 <div className="relative flex flex-col justify-between border border-line-accent bg-surface p-6 shadow-lg transition-colors duration-200 hover:border-violet-400/40 sm:p-8 md:col-span-2 xl:col-span-1">
 <div className="flex flex-col gap-6">
 <div className="flex items-center gap-2.5">
 <div className="p-2.5 bg-surface/5 dark:bg-surface/10 text-ink border border-line-accent">
 <Building2 className="w-5 h-5" />
 </div>
 <div>
 <h2 className="text-xl font-bold">{t("businessTitle")}</h2>
 <p className="text-xs text-subtle dark:text-muted-ink">
 {t("businessSubtitle")}
 </p>
 </div>
 </div>

 <div className="flex items-baseline gap-1 my-2">
 <span className="text-4xl sm:text-5xl font-extrabold tracking-tight">
 {businessPlan
 ? formatMoney(businessPlan.price, businessPlan.currency)
 : "—"}
 </span>
 <span className="text-xs text-subtle dark:text-muted-ink font-medium">
 / {billingCycle === "monthly" ? t("month") : t("year")}
 </span>
 </div>

 <div className="h-px w-full bg-raised dark:bg-raised" />

 <ul className="flex flex-col gap-3.5 my-2">
 {businessList.map((feature, idx) => (
 <li
 key={idx}
 className="flex items-center gap-3 text-xs sm:text-sm font-medium text-ink-secondary dark:text-ink-secondary"
 >
 <div className="p-1 bg-raised dark:bg-raised text-ink-secondary dark:text-ink-secondary shrink-0">
 <Check className="w-3.5 h-3.5" />
 </div>
 <span>{feature}</span>
 </li>
 ))}
 </ul>
 </div>

 <BaseLink
 href={
 businessPlan
 ? `/plans/payment?planId=${businessPlan.id}&cycle=${billingCycle}`
 : "/plans/payment"
 }
 className="group mt-8 flex h-12 w-full items-center justify-center gap-2 border border-violet-400/30 bg-canvas text-sm font-bold text-ink transition-colors hover:bg-violet-500/10"
 >
 <span>{t("upgradeBusiness")}</span>
 <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
 </BaseLink>
 </div>
 </div>
 )}

 {!loading && !error && paidPlans.length === 0 ? (
 <p className="mt-8 text-center text-sm text-subtle" role="status">
 {t("emptyPaidPlans")}
 </p>
 ) : null}

 <div className="mt-16 p-6 bg-surface/40 border border-line flex items-center justify-center gap-1.5 max-w-4xl mx-auto text-xs text-muted-ink">
 <HelpCircle className="w-4 h-4 shrink-0" />
 <span>{t("needHelp")}</span>
 </div>
 </main>
 </>
 );
};

export default PlansPage;
