"use client";

import { useTranslations } from "next-intl";
import BaseLink from "../../../components/ui/BaseLink";
import { StoreDashHeader, StoreNotice, storeGhostButtonClass } from "../../../components/main/store-dashboard/StoreDashUi";
import { useStoreStore } from "@/store/store.store";
import { storeDashboardHref } from "@/lib/stores";

const StoreMarketingPage = () => {
 const t = useTranslations("StoreDashboard");
 const storeName = useStoreStore((state) => state.currentStore?.step1?.storeName?.trim() || "");
 return (
 <>
 <StoreDashHeader title={t("marketingTitle")} description={t("marketingDescription")} />
 <StoreNotice title={t("unavailableTitle")} description={t("marketingUnavailable")} />
 <BaseLink href={storeDashboardHref(storeName, "analytics")} className={storeGhostButtonClass}>
 {t("analytics")}
 </BaseLink>
 </>
 );
};

export default StoreMarketingPage;
