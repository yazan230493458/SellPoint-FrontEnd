"use client";

import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import StoreProductForm from "../../../../components/main/store-dashboard/StoreProductForm";
import {
 StoreDashHeader,
 StoreEmpty,
 StoreLoading,
} from "../../../../components/main/store-dashboard/StoreDashUi";
import { useStoreDashboard } from "@/lib/use-store-dashboard";
import { storeDashboardHref } from "@/lib/stores";

const EditStoreProductPage = () => {
 const t = useTranslations("StoreDashboard");
 const router = useRouter();
 const params = useParams();
 const productId = Number(Array.isArray(params?.productId) ? params.productId[0] : params?.productId);
 const { currentStore, products, entitlements, loading } = useStoreDashboard();
 const storeName = currentStore?.step1?.storeName?.trim() || "";
 const product = products.find((item) => item.id === productId);

 if (loading || !currentStore) return <StoreLoading label={t("loading")} />;
 if (!product) return <StoreEmpty>{t("productMissing")}</StoreEmpty>;

 return (
 <>
 <StoreDashHeader title={t("editProductTitle")} description={product.title} />
 <StoreProductForm
 storeId={currentStore.id}
 inventoryEnabled={Boolean(entitlements?.inventory)}
 product={product}
 onSaved={() => router.push(storeDashboardHref(storeName, "products"))}
 />
 </>
 );
};

export default EditStoreProductPage;
