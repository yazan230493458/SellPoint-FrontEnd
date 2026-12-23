"use client";

import React, { useEffect, useState } from "react";
import { useStoreStore, type ActiveStore } from "@/store/store.store";
import { apiRequest, ApiError } from "@/lib/api";
import { apiStoreToActive, storefrontHref, type ApiStore } from "@/lib/stores";
import ShopHeader from "./ShopHeader";
import ShopHeroSection from "./ShopHero";
import ShopBanner from "./ShopBanner";
import ShopSlider, { type SliderProductConfig as ShopSliderProduct } from "./ShopSlider";
import ShopFooter from "./ShopFooter";
import { ShoppingCartPanel } from "./ShoppingCartPanel";
import Alert from "../ui/Alert";
import { StoreSection } from "@/lib/store-editor.types";
import { cartItemsFor, useCartStore } from "@/store/cart.store";
import { Store as StoreIcon, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { useAlertStore } from "@/store/alert.store";
import { useUserStore } from "@/store/user.store";

type StoreSectionView = StoreSection & {
 heroImage?: string;
};

type StoreProps = {
 query?: string;
 entityName?: string;
 totalCartCount?: number;
 setIsCartOpen?: (isOpen: boolean) => void;
 onAddToCart?: (product: ShopSliderProduct) => void;
};

const Store: React.FC<StoreProps> = ({
 entityName,
 totalCartCount: totalCartCountProp,
 setIsCartOpen: setIsCartOpenProp,
 onAddToCart: onAddToCartProp,
}) => {
 const t = useTranslations("Storefront");
 const tEditor = useTranslations("StoreEditor");
 const router = useRouter();
 const stores = useStoreStore((state) => state.stores);
 const currentStoreFromState = useStoreStore((state) => state.currentStore);
 const addStore = useStoreStore((state) => state.addStore);
 const isAuthenticated = useUserStore((state) => state.isAuthenticated);
 const { setTitle, setDescription, onOpen } = useAlertStore();
 const [remoteStore, setRemoteStore] = useState<ActiveStore | null>(null);
 const [remoteProducts, setRemoteProducts] = useState<ShopSliderProduct[]>([]);
 const carts = useCartStore((state) => state.carts);
 const addCartItem = useCartStore((state) => state.addItem);
 const updateCartQty = useCartStore((state) => state.updateQty);
 const clearCart = useCartStore((state) => state.clear);
 const [isCartOpen, setIsCartOpenState] = useState(false);

 useEffect(() => {
 if (!entityName) return;
 let cancelled = false;
 setRemoteStore(null);
 void apiRequest<{ store: ApiStore }>(`/api/stores/${encodeURIComponent(entityName)}`, {
 auth: false,
 })
 .then((result) => {
 if (cancelled) return;
 const activeStore = apiStoreToActive(result.store);
 setRemoteStore(activeStore);
 addStore(activeStore);
 return apiRequest<{ products: Array<{ id: number; title: string; price: string; imageUrl: string }> }>(
 `/api/stores/${result.store.id}/products`,
 { auth: false },
 );
 })
 .then((result) => {
 if (cancelled || !result) return;
 setRemoteProducts(
 result.products.map((product) => ({
 id: String(product.id),
 title: product.title,
 price: product.price,
 image: product.imageUrl || "/placeholder.png",
 })),
 );
 result.products.forEach((product) => {
 void apiRequest(`/api/products/${product.id}/view`, { method: "POST" }).catch(() => undefined);
 });
 })
 .catch(() => undefined);
 return () => {
 cancelled = true;
 };
 }, [addStore, entityName]);
 const currentStore = React.useMemo(() => {
 if (remoteStore) return remoteStore;
 if (!entityName) return currentStoreFromState;
 const decodedName = decodeURIComponent(entityName).toLowerCase();
 return (
 stores.find((item) => {
 const uName = (item.username || "").toLowerCase();
 const sName = (item.step1?.storeName || "").toLowerCase();
 return (
 uName === decodedName ||
 sName === decodedName ||
 item.id.toString() === decodedName
 );
 }) ||
 (currentStoreFromState &&
 ((currentStoreFromState.username || "").toLowerCase() === decodedName ||
 (currentStoreFromState.step1?.storeName || "").toLowerCase() === decodedName ||
 currentStoreFromState.id.toString() === decodedName)
 ? currentStoreFromState
 : null)
 );
 }, [remoteStore, stores, currentStoreFromState, entityName]);
 const [headerSearchTerm, setHeaderSearchTerm] = useState("");

 const handleSearchSubmit = (term: string) => {
 const cleanTerm = term.trim();
 if (!cleanTerm || !entityName) return;
 router.push(
 `/search/store/${encodeURIComponent(entityName)}/${encodeURIComponent(cleanTerm)}`,
 );
 };

 const setIsCartOpen = (open: boolean) => {
 setIsCartOpenState(open);
 setIsCartOpenProp?.(open);
 };

 const storeCartKey = currentStore ? String(currentStore.id) : "";
 const cartItems = cartItemsFor(carts, storeCartKey);

 const handleAddToCart = (product: ShopSliderProduct) => {
 if (onAddToCartProp) {
 onAddToCartProp(product);
 return;
 }
 if (!storeCartKey) return;
 addCartItem(storeCartKey, {
 id: product.id,
 title: product.title,
 price: product.price,
 image: product.image,
 });
 setIsCartOpen(true);
 };

 const handleUpdateCartQty = (id: number, delta: number) => {
 updateCartQty(storeCartKey, id, delta);
 };

 const localCartCount = cartItems.reduce(
 (acc, item) => acc + item.quantity,
 0,
 );
 const totalCartCount = totalCartCountProp ?? localCartCount;
 const totalCartPrice = cartItems.reduce(
 (acc, item) => acc + item.price * item.quantity,
 0,
 );

 const showAlert = (titleText: string, descriptionText: string) => {
 if (setTitle) setTitle(titleText);
 if (setDescription) setDescription(descriptionText);
 if (onOpen) onOpen();
 };

 if (!currentStore) {
 return (
 <div className="w-full p-12 bg-surface border border-line text-center space-y-4 shadow-lg">
 <div className="inline-flex p-4 bg-raised dark:bg-raised text-muted-ink dark:text-muted-ink">
 <StoreIcon className="w-8 h-8" />
 </div>
 <h2 className="text-xl font-bold">{t("storeNotFound")}</h2>
 <p className="text-sm text-subtle dark:text-muted-ink">
 {t("storeNotFoundDescription")}
 </p>
 </div>
 );
 }

 const storeName =
 currentStore.step1?.storeName?.trim() || t("luxuryStoreName");
 const sections: StoreSectionView[] =
 (currentStore.sections as StoreSectionView[] | undefined) || [];

 return (
 <>
 <Alert />
 <ShoppingCartPanel
 isOpen={isCartOpen}
 onClose={() => setIsCartOpen(false)}
 cartItems={cartItems}
 totalCartCount={totalCartCount}
 totalCartPrice={totalCartPrice}
 onUpdateQty={handleUpdateCartQty}
 onCheckout={() => {
 const storeId = currentStore.id;
 if (!isAuthenticated) {
 showAlert(tEditor("checkoutTitle"), tEditor("checkoutDescription"));
 setIsCartOpen(false);
 return;
 }
 if (!storeId || cartItems.length === 0) {
 setIsCartOpen(false);
 return;
 }
 void apiRequest(`/api/stores/${storeId}/orders`, {
 method: "POST",
 body: {
 items: cartItems.map((item) => ({
 productId: item.id,
 quantity: item.quantity,
 })),
 },
 })
 .then(() => {
 clearCart(storeCartKey);
 showAlert(tEditor("checkoutTitle"), tEditor("checkoutDescription"));
 setIsCartOpen(false);
 })
 .catch((error: unknown) => {
 const message =
 error instanceof ApiError
 ? error.message
 : tEditor("checkoutDescription");
 showAlert(tEditor("checkoutTitle"), message);
 });
 }}
 />
 <div className="flex flex-col space-y-10 p-6 md:p-8 bg-surface border border-line-accent shadow-lg transition-colors duration-200 relative">
 <div className="text-xs font-bold text-subtle dark:text-muted-ink uppercase tracking-widest text-center pb-2 border-b border-line flex items-center justify-between">
 <span>{t("previewMode")}</span>
 <BaseLink
 href={storefrontHref(currentStore.step1?.storeName || "")}
 className="inline-flex items-center gap-1.5 text-xs text-ink hover:underline font-semibold"
 >
 <ExternalLink className="w-3.5 h-3.5" />
 <span>{t("visitStorefront")}</span>
 </BaseLink>
 </div>

 {remoteProducts.length > 0 &&
 !sections.some((section) => section.enabled && section.type === "slider") ? (
 <ShopSlider
 sliderProducts={remoteProducts}
 onAddToCart={handleAddToCart}
 />
 ) : null}

 {sections
 .filter((s) => s.enabled)
 .map((sec) => {
 const sourceProducts =
 remoteProducts.length > 0 && sec.type === "slider"
 ? remoteProducts
 : (sec.sliderProducts ?? []).map((product) => ({
 id: String(product.id),
 title: product.title,
 price: product.price,
 image: product.image,
 }));
 const processedSliderProducts = sourceProducts;

 return (
 <div key={`preview-${sec.id}`} className="w-full">
 {sec.type === "header" && (
 <ShopHeader
 storeName={storeName}
 navAlignment={sec.navAlignment}
 navButtons={sec.navButtons}
 rightNavButtons={sec.rightNavButtons}
 headerButtons={sec.headerButtons}
 totalCartCount={totalCartCount}
 setIsCartOpen={setIsCartOpen}
 searchTerm={headerSearchTerm}
 onSearchChange={setHeaderSearchTerm}
 onSearchSubmit={handleSearchSubmit}
 />
 )}

 {sec.type === "hero" && (
 <ShopHeroSection
 storeName={storeName}
 bgColor={sec.bgColor}
 heroTitle={sec.heroTitle || storeName}
 heroSubtitle={sec.heroSubtitle}
 buttonText={sec.buttonText}
 heroButtons={sec.heroButtons}
 heroImage={sec.heroImage}
 />
 )}

 {sec.type === "banner" && (
 <ShopBanner
 title={sec.title || storeName}
 description={sec.footerDescription}
 buttonText={sec.buttonText}
 bgColor={sec.bgColor}
 />
 )}

 {sec.type === "slider" && (
 <ShopSlider
 buttonText={sec.buttonText}
 sliderProducts={processedSliderProducts}
 onAddToCart={handleAddToCart}
 />
 )}

 {sec.type === "footer" && (
 <ShopFooter
 storeName={storeName}
 bgColor={sec.bgColor}
 footerTitle={sec.footerTitle || storeName}
 footerDescription={sec.footerDescription}
 buttonText={sec.buttonText}
 />
 )}
 </div>
 );
 })}
 </div>
 </>
 );
};

export default Store;
