"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import StoreProductForm from "../../../../components/main/store-dashboard/StoreProductForm";
import { StoreDashHeader, StoreLoading } from "../../../../components/main/store-dashboard/StoreDashUi";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { storeDashboardHref } from "@/lib/stores";

const NewStoreProductPage = () => {
 const t = useTranslations("StoreDashboard");
 const router = useRouter();
 const { currentStore, entitlements, loading } = useStoreDashboard();
 const storeName = currentStore?.step1?.storeName?.trim() || "";

 if (loading || !currentStore) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader title={t("newProductTitle")} description={t("newProductDescription")} />
 <StoreProductForm
 storeId={currentStore.id}
 inventoryEnabled={Boolean(entitlements?.inventory)}
 onSaved={() => router.push(storeDashboardHref(storeName, "products"))}
 />
 </>
 );
};

export default NewStoreProductPage;
