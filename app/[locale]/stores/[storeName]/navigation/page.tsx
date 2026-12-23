"use client";

import { useTranslations } from "next-intl";
import BaseLink from "../../../components/ui/BaseLink";
import {
 StoreDashHeader,
 StoreEmpty,
 StorePanel,
 storeButtonClass,
} from "../../../components/main/store-dashboard/StoreDashUi";
import { useStoreStore } from "@/store/store.store";
import { storeDashboardHref } from "@/lib/stores";
import type { StoreSection } from "@/lib/store-editor.types";

const StoreNavigationPage = () => {
 const t = useTranslations("StoreDashboard");
 const currentStore = useStoreStore((state) => state.currentStore);
 const storeName = currentStore?.step1?.storeName?.trim() || "";
 const sections = (currentStore?.sections ?? []) as StoreSection[];
 const header = sections.find((section) => section.type === "header");
 const buttons = header?.headerButtons ?? [];
 const navButtons = [...(header?.navButtons ?? []), ...(header?.rightNavButtons ?? [])];

 return (
 <>
 <StoreDashHeader
 title={t("navigationTitle")}
 description={t("navigationDescription")}
 actions={
 <BaseLink href={storeDashboardHref(storeName, "design")} className={storeButtonClass}>
 {t("editInDesign")}
 </BaseLink>
 }
 />
 <StorePanel title={t("headerButtons")}>
 {buttons.length === 0 ? (
 <StoreEmpty>{t("noNavigationItems")}</StoreEmpty>
 ) : (
 <ul className="flex flex-col gap-2 text-sm">
 {buttons.map((button) => (
 <li key={button.id} className="flex justify-between gap-3 border border-line-accent px-3 py-2">
 <span>{button.label}</span>
 <span className="text-subtle">{button.enabled ? t("statusActive") : t("statusInactive")}</span>
 </li>
 ))}
 </ul>
 )}
 </StorePanel>
 <StorePanel title={t("navButtons")}>
 {navButtons.length === 0 ? (
 <StoreEmpty>{t("noNavigationItems")}</StoreEmpty>
 ) : (
 <ul className="flex flex-col gap-2 text-sm">
 {navButtons.map((button) => (
 <li key={button.id} className="border border-line-accent px-3 py-2">
 {button.label}
 </li>
 ))}
 </ul>
 )}
 </StorePanel>
 </>
 );
};

export default StoreNavigationPage;
