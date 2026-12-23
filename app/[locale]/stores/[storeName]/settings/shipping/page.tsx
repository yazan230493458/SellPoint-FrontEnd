"use client";

import { useTranslations } from "next-intl";
import { StoreDashHeader, StoreNotice } from "../../../../components/main/store-dashboard/StoreDashUi";

const StoreShippingSettingsPage = () => {
 const t = useTranslations("StoreDashboard");
 return (
 <>
 <StoreDashHeader title={t("shippingTitle")} description={t("shippingDescription")} />
 <StoreNotice title={t("unavailableTitle")} description={t("shippingSettingsUnavailable")} />
 </>
 );
};

export default StoreShippingSettingsPage;
