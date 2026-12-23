"use client";

import { useTranslations } from "next-intl";
import { StoreDashHeader, StoreNotice } from "../../../components/main/store-dashboard/StoreDashUi";

const StorePromotionsPage = () => {
 const t = useTranslations("StoreDashboard");
 return (
 <>
 <StoreDashHeader title={t("promotionsTitle")} description={t("promotionsDescription")} />
 <StoreNotice title={t("unavailableTitle")} description={t("promotionsUnavailable")} />
 </>
 );
};

export default StorePromotionsPage;
