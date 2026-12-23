"use client";

import { useTranslations } from "next-intl";
import { StoreDashHeader, StoreNotice } from "../../../components/main/store-dashboard/StoreDashUi";

const StoreDiscountsPage = () => {
 const t = useTranslations("StoreDashboard");
 return (
 <>
 <StoreDashHeader title={t("discountsTitle")} description={t("discountsDescription")} />
 <StoreNotice title={t("unavailableTitle")} description={t("discountsUnavailable")} />
 </>
 );
};

export default StoreDiscountsPage;
