"use client";

import { useTranslations } from "next-intl";
import BaseLink from "../../../components/ui/BaseLink";
import {
 StoreDashHeader,
 StoreLoading,
 StorePanel,
 storeButtonClass,
} from "../../../components/main/store-dashboard/StoreDashUi";
import { useStoreDashboard } from "@/lib/use-store-dashboard";

const StoreSubscriptionPage = () => {
 const t = useTranslations("StoreDashboard");
 const { entitlements, loading } = useStoreDashboard();

 if (loading) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader title={t("subscriptionTitle")} description={t("subscriptionDescription")} />
 <StorePanel title={t("currentPlan")}>
 <p className="text-lg font-semibold text-ink">{entitlements?.planName || "—"}</p>
 <ul className="mt-4 flex flex-col gap-2 text-sm text-ink-secondary">
 <li>{t("featureInventory")}: {entitlements?.inventory ? t("enabled") : t("disabled")}</li>
 <li>{t("featureOrders")}: {entitlements?.orders ? t("enabled") : t("disabled")}</li>
 <li>{t("featureReports")}: {entitlements?.salesReports ? t("enabled") : t("disabled")}</li>
 </ul>
 <BaseLink href="/plans" className={`${storeButtonClass} mt-5`}>
 {t("viewPlans")}
 </BaseLink>
 </StorePanel>
 </>
 );
};

export default StoreSubscriptionPage;
