"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, PackageSearch, Search, ShoppingCart, Store } from "lucide-react";
import { apiRequest, assetUrl, ApiError } from "@/lib/api";
import type { ApiStore } from "@/lib/stores";
import { cssUrl, isSafeImageSrc } from "@/lib/safe-href";
import { formatMoney } from "@/lib/format-price";
import { features } from "@/app/[locale]/features";
import { useHydrated } from "@/lib/use-hydrated";
import { useRouter } from "@/i18n/navigation";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import Button from "@/app/[locale]/components/ui/Button";
import Header from "@/app/[locale]/components/main/Header";
import ShopHeader from "@/app/[locale]/components/main/ShopHeader";
import { ShoppingCartPanel } from "@/app/[locale]/components/main/ShoppingCartPanel";
import Alert from "@/app/[locale]/components/ui/Alert";
import type { StoreSection } from "@/lib/store-editor.types";
import { cartItemsFor, useCartStore } from "@/store/cart.store";
import { useAlertStore } from "@/store/alert.store";
import { useUserStore } from "@/store/user.store";

type StoreProduct = {
 id: number | string;
 title: string;
 description?: string;
 price: string | number;
 imageUrl?: string;
 image?: string;
 quantity?: number;
 views?: number;
 isActive?: boolean;
};

const decodeParam = (value: string) => {
 try {
 return decodeURIComponent(value);
 } catch {
 return value;
 }
};

const matchesQuery = (product: StoreProduct, query: string) => {
 const words = query
 .trim()
 .split(/\s+/)
 .map((word) => word.trim())
 .filter(Boolean);

 if (words.length === 0) return true;

 const haystack = `${product.title} ${product.description ?? ""}`.toLocaleLowerCase();
 return words.every((word) => haystack.includes(word.toLocaleLowerCase()));
};

const productImage = (product: StoreProduct) => {
 const image = assetUrl(product.imageUrl || product.image);
 return isSafeImageSrc(image) ? image : "/placeholder.png";
};

const productPrice = (price: string | number, currency: string) => {
 const raw = String(price).trim();
 if (!raw) return "";
 if (/[^\d.,\s-]/.test(raw)) return raw;
 const formatted = formatMoney(raw, currency);
 return formatted || raw;
};

const publicStoreRequest = async <T,>(path: string): Promise<T> => {
 try {
 return await apiRequest<T>(path, { auth: false });
 } catch (error) {
 if (!(error instanceof ApiError) || error.status !== 401) throw error;
 await apiRequest("/api/me").catch(() => undefined);
 return apiRequest<T>(path, { auth: false });
 }
};

export default function StoreProductSearchPage() {
 const t = useTranslations("Storefront");
 const tSearch = useTranslations("SearchPage");
 const tEditor = useTranslations("StoreEditor");
 const params = useParams();
 const router = useRouter();
 const mounted = useHydrated();
 const isAuthenticated = useUserStore((state) => state.isAuthenticated);
 const { setTitle, setDescription, onOpen } = useAlertStore();
 const carts = useCartStore((state) => state.carts);
 const addCartItem = useCartStore((state) => state.addItem);
 const updateCartQty = useCartStore((state) => state.updateQty);
 const clearCart = useCartStore((state) => state.clear);

 const type = decodeParam((params?.type as string) || "");
 const storeNameParam = decodeParam((params?.name as string) || "");
 const searchParam = decodeParam((params?.search as string) || "");
 const isStoreRoute =
 features.stores &&
 ["store", "stores", "bl"].includes(type.toLowerCase());

 const [draftQuery, setDraftQuery] = useState(searchParam);
 const [syncedSearch, setSyncedSearch] = useState(searchParam);
 const [store, setStore] = useState<ApiStore | null>(null);
 const [products, setProducts] = useState<StoreProduct[]>([]);
 const [error, setError] = useState("");
 const [storeMissing, setStoreMissing] = useState(false);
 const [isCartOpen, setIsCartOpen] = useState(false);
 const [addingId, setAddingId] = useState<string | null>(null);
 const addingIds = useRef(new Set<string>());
 const requestKey = `${isStoreRoute ? "store" : "other"}:${storeNameParam}`;
 const [loadedKey, setLoadedKey] = useState<string | null>(null);
 const loading = mounted && isStoreRoute && Boolean(storeNameParam) && loadedKey !== requestKey;

 if (searchParam !== syncedSearch) {
 setSyncedSearch(searchParam);
 setDraftQuery(searchParam);
 }

 useEffect(() => {
 if (!mounted || !isStoreRoute || !storeNameParam) return;

 let cancelled = false;

 void publicStoreRequest<{ store: ApiStore }>(
 `/api/stores/${encodeURIComponent(storeNameParam)}`,
 )
 .then(async (result) => {
 if (cancelled) return;
 setStore(result.store);
 const catalog = await publicStoreRequest<{ products: StoreProduct[] }>(
 `/api/stores/${result.store.id}/products`,
 );
 if (cancelled) return;

 if (catalog.products.length > 0) {
 setProducts(catalog.products);
 } else {
 const sections = Array.isArray(result.store.sections)
 ? (result.store.sections as StoreSection[])
 : [];
 const sliderProducts = sections
 .filter((section) => section.enabled && section.type === "slider")
 .flatMap((section) => section.sliderProducts ?? [])
 .map((product) => ({
 id: product.id,
 title: product.title,
 price: product.price,
 image: product.image,
 }));
 setProducts(sliderProducts);
 }
 setStoreMissing(false);
 setError("");
 setLoadedKey(requestKey);
 })
 .catch((reason: unknown) => {
 if (cancelled) return;
 setStore(null);
 setProducts([]);
 if (reason instanceof ApiError && reason.status === 404) {
 setStoreMissing(true);
 setError("");
 } else {
 setStoreMissing(false);
 setError(
 reason instanceof ApiError && reason.status === 429
 ? tSearch("rateLimited")
 : reason instanceof ApiError
 ? reason.message
 : tSearch("loadError"),
 );
 }
 setLoadedKey(requestKey);
 });

 return () => {
 cancelled = true;
 };
 }, [isStoreRoute, mounted, requestKey, storeNameParam, tSearch]);

 const visibleProducts = useMemo(
 () => products.filter((product) => matchesQuery(product, searchParam)),
 [products, searchParam],
 );

 const storeHref = `/search/store/${encodeURIComponent(storeNameParam)}`;
 const resolvedStoreName = store?.storeName?.trim() || storeNameParam;
 const storeCartKey = store ? String(store.id) : "";
 const cartItems = cartItemsFor(carts, storeCartKey);
 const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
 const totalCartPrice = cartItems.reduce(
 (sum, item) => sum + item.price * item.quantity,
 0,
 );
 const headerSection = Array.isArray(store?.sections)
 ? (store.sections as StoreSection[]).find(
 (section) => section.enabled && section.type === "header",
 )
 : undefined;

 const showAlert = (titleText: string, descriptionText: string) => {
 if (setTitle) setTitle(titleText);
 if (setDescription) setDescription(descriptionText);
 if (onOpen) onOpen();
 };

 const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
 event.preventDefault();
 const cleanTerm = draftQuery.trim();
 if (!cleanTerm || !storeNameParam) return;
 router.push(
 `/search/store/${encodeURIComponent(storeNameParam)}/${encodeURIComponent(cleanTerm)}`,
 );
 };

 const submitHeaderSearch = (term: string) => {
 const cleanTerm = term.trim();
 if (!cleanTerm || !storeNameParam) return;
 setDraftQuery(cleanTerm);
 router.push(
 `/search/store/${encodeURIComponent(storeNameParam)}/${encodeURIComponent(cleanTerm)}`,
 );
 };

 const handleAddToCart = (product: StoreProduct) => {
 const key = String(product.id);
 if (!storeCartKey || addingIds.current.has(key)) return;

 if (!store?.ordersEnabled) {
 showAlert(t("addToCart"), t("ordersRequireBusiness"));
 return;
 }

 if (
 product.isActive === false ||
 (store.inventoryEnabled && typeof product.quantity === "number" && product.quantity <= 0)
 ) {
 showAlert(t("addToCart"), t("addToCartUnavailable"));
 return;
 }

 const productId = Number(product.id);
 if (!Number.isInteger(productId)) {
 showAlert(t("addToCart"), t("addToCartFailed"));
 return;
 }

 addingIds.current.add(key);
 setAddingId(key);

 const added = addCartItem(storeCartKey, {
 id: productId,
 title: product.title,
 price: product.price,
 image: productImage(product),
 ...(store.inventoryEnabled ? { quantity: product.quantity } : {}),
 });

 if (!added) {
 showAlert(t("addToCart"), t("addToCartUnavailable"));
 } else {
 showAlert(t("addedToCartTitle"), t("addedToCart", { title: product.title }));
 setIsCartOpen(true);
 }

 window.setTimeout(() => {
 addingIds.current.delete(key);
 setAddingId((current) => (current === key ? null : current));
 }, 450);
 };

 const handleCheckout = () => {
 const storeId = store?.id;
 if (!isAuthenticated) {
 showAlert(tEditor("checkoutTitle"), tEditor("checkoutDescription"));
 setIsCartOpen(false);
 return;
 }
 if (!storeId || cartItems.length === 0) {
 setIsCartOpen(false);
 return;
 }
 if (!store?.ordersEnabled) {
 showAlert(tEditor("checkoutTitle"), t("ordersRequireBusiness"));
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
 .catch((checkoutError: unknown) => {
 const message =
 checkoutError instanceof ApiError
 ? checkoutError.message
 : tEditor("checkoutDescription");
 showAlert(tEditor("checkoutTitle"), message);
 });
 };

 if (!mounted) {
 return (
 <>
 <Header />
 <main className="mt-30 flex min-h-dvh w-full items-center justify-center p-4" aria-busy="true">
 <div className="h-10 w-40 animate-pulse border border-line-accent bg-surface motion-reduce:animate-none" />
 </main>
 </>
 );
 }

 if (!isStoreRoute) {
 return (
 <>
 <Header />
 <main className="mt-30 flex min-h-dvh w-full items-center justify-center p-4">
 <div className="w-full max-w-xl border border-line bg-surface p-12 text-center shadow-lg dark:border-line dark:bg-surface">
 <div className="mx-auto mb-4 inline-flex bg-raised p-4 text-ink-secondary dark:bg-raised dark:text-ink-secondary">
 <Search className="h-8 w-8" />
 </div>
 <h1 className="text-xl font-bold">{tSearch("searchQuery", { name: searchParam || tSearch("emptyQuery") })}</h1>
 <p className="mt-2 text-sm text-subtle dark:text-muted-ink">
 {tSearch("invalidRoute", {
 storeExample: tSearch("storeExample"),
 adExample: tSearch("adExample"),
 })}
 </p>
 </div>
 </main>
 </>
 );
 }

 return (
 <>
 <Header />
 <Alert />
 <ShoppingCartPanel
 isOpen={isCartOpen}
 onClose={() => setIsCartOpen(false)}
 cartItems={cartItems}
 totalCartCount={totalCartCount}
 totalCartPrice={totalCartPrice}
 onUpdateQty={(id, delta) => updateCartQty(storeCartKey, id, delta)}
 onCheckout={handleCheckout}
 />
 <main className="mt-30 flex min-h-dvh w-full flex-col items-center px-4 py-5 pb-16 text-ink sm:px-5">
 <section className="flex w-full max-w-7xl flex-col gap-6 border border-line bg-surface p-5 shadow-lg sm:p-6 md:p-8 dark:border-line dark:bg-surface">
 <ShopHeader
 storeName={resolvedStoreName}
 navAlignment={headerSection?.navAlignment}
 navButtons={headerSection?.navButtons}
 rightNavButtons={headerSection?.rightNavButtons}
 headerButtons={headerSection?.headerButtons}
 totalCartCount={totalCartCount}
 setIsCartOpen={setIsCartOpen}
 searchTerm={draftQuery}
 onSearchChange={setDraftQuery}
 onSearchSubmit={submitHeaderSearch}
 />

 <div className="flex flex-col gap-4 border-b border-line pb-5 dark:border-line">
 <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
 <BaseLink
 href={storeHref}
 className="inline-flex items-center gap-2 text-sm font-semibold text-muted-ink hover:text-ink dark:text-ink-secondary dark:hover:text-ink"
 >
 <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
 <span>{t("backToStore")}</span>
 </BaseLink>
 <div className="inline-flex items-center gap-2 text-sm font-semibold text-subtle dark:text-muted-ink">
 <Store className="h-4 w-4" />
 <span className="truncate">{resolvedStoreName}</span>
 </div>
 </div>

 <div className="flex flex-col gap-2">
 <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
 {t("searchResultsTitle")}
 </h1>
 <p className="text-sm text-subtle dark:text-muted-ink">
 {t("searchResultsFor", { query: searchParam || tSearch("emptyQuery") })}
 </p>
 </div>

 <form onSubmit={submitSearch} className="flex w-full flex-col gap-3 sm:flex-row">
 <label className="relative min-w-0 flex-1">
 <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-muted-ink">
 <Search className="h-4 w-4" />
 </span>
 <input
 type="search"
 value={draftQuery}
 onChange={(event) => setDraftQuery(event.target.value)}
 placeholder={t("searchProduct")}
 aria-label={t("searchProduct")}
 className="h-12 w-full border border-line-accent bg-canvas ps-10 pe-4 text-sm text-ink outline-none transition-colors focus:border-violet-400/60 focus:ring-1 focus:ring-violet-500/40"
 />
 </label>
 <Button
 type="submit"
 className="h-12 bg-violet-600 px-5 text-sm font-semibold text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] transition-colors hover:bg-violet-500"
 >
 {t("searchSubmit")}
 </Button>
 </form>

 {!loading && !storeMissing && !error ? (
 <p className="text-sm font-semibold text-muted-ink dark:text-ink-secondary">
 {t("searchResultsCount", { count: visibleProducts.length })}
 </p>
 ) : null}
 {!loading && !storeMissing && !error && store && !store.ordersEnabled ? (
 <p className="text-sm leading-6 text-subtle dark:text-muted-ink">{t("ordersRequireBusiness")}</p>
 ) : null}
 </div>

 {loading ? (
 <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
 {Array.from({ length: 6 }).map((_, index) => (
 <div
 key={`loading-${index}`}
 className="animate-pulse border border-line bg-surface p-5 dark:border-line dark:bg-canvas"
 >
 <div className="mb-4 aspect-[4/3] bg-raised dark:bg-raised" />
 <div className="mb-2 h-4 w-2/3 bg-raised dark:bg-raised" />
 <div className="h-4 w-1/3 bg-raised dark:bg-raised" />
 </div>
 ))}
 <p className="sr-only">{t("loadingProducts")}</p>
 </div>
 ) : null}

 {!loading && storeMissing ? (
 <div className="flex flex-col items-center justify-center border border-line bg-surface p-12 text-center dark:border-line dark:bg-canvas">
 <div className="mb-4 bg-raised p-4 text-muted-ink dark:bg-raised dark:text-ink-secondary">
 <Store className="h-8 w-8" />
 </div>
 <h2 className="text-xl font-bold">{t("storeNotFound")}</h2>
 <p className="mt-2 max-w-md text-sm text-subtle dark:text-muted-ink">
 {t("storeNotFoundDescription")}
 </p>
 </div>
 ) : null}

 {!loading && error ? (
 <p className="border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-danger-fg" role="alert">{error}</p>
 ) : null}

 {!loading && !storeMissing && !error && visibleProducts.length === 0 ? (
 <div className="flex flex-col items-center justify-center border border-line bg-surface p-12 text-center dark:border-line dark:bg-canvas">
 <div className="mb-4 bg-raised p-4 text-muted-ink dark:bg-raised dark:text-ink-secondary">
 <PackageSearch className="h-8 w-8" />
 </div>
 <h2 className="text-xl font-bold">{t("noProductsFound")}</h2>
 <p className="mt-2 max-w-md text-sm text-subtle dark:text-muted-ink">
 {t("noProductsFoundDescription")}
 </p>
 </div>
 ) : null}

 {!loading && !storeMissing && !error && visibleProducts.length > 0 ? (
 <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
 {visibleProducts.map((product) => {
 const unavailable =
 product.isActive === false ||
 Boolean(store?.inventoryEnabled && typeof product.quantity === "number" && product.quantity <= 0);
 const busy = addingId === String(product.id);

 return (
 <article
 key={`${product.id}-${product.title}`}
 className="flex h-full flex-col border border-line bg-surface p-5 shadow-lg dark:border-line dark:bg-canvas"
 >
 <div className="relative mb-4 aspect-[4/3] overflow-hidden bg-surface">
 {productImage(product).startsWith("data:image/") ? (
 <div
 role="img"
 aria-label={product.title}
 className="absolute inset-0 h-full w-full bg-cover bg-center"
 style={{ backgroundImage: cssUrl(productImage(product)) }}
 />
 ) : (
 <Image
 src={productImage(product)}
 alt={product.title}
 fill
 unoptimized
 className="object-cover"
 />
 )}
 </div>
 <h2 className="truncate text-lg font-bold" title={product.title}>
 {product.title}
 </h2>
 {product.description ? (
 <p className="mt-1 line-clamp-2 text-sm text-subtle dark:text-muted-ink">
 {product.description}
 </p>
 ) : null}
 <div className="mt-auto flex items-end justify-between gap-3 pt-4">
 <span className="text-lg font-black">
 {productPrice(product.price, tSearch("currency"))}
 </span>
 <div className="flex flex-col items-end gap-1 text-xs text-subtle dark:text-muted-ink">
 {typeof product.views === "number" ? (
 <span>{t("productViews", { count: product.views })}</span>
 ) : null}
 {store?.inventoryEnabled && typeof product.quantity === "number" ? (
 <span>
 {product.quantity > 0
 ? t("inStock", { count: product.quantity })
 : t("outOfStock")}
 </span>
 ) : null}
 </div>
 </div>
 <Button
 type="button"
 disabled={unavailable || busy || !store?.ordersEnabled}
 onClick={() => handleAddToCart(product)}
 className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 bg-surface px-5 py-2.5 text-sm font-semibold text-ink shadow-lg shadow-black/5 transition-colors duration-200 ease-in-out hover:bg-raised disabled:cursor-not-allowed disabled:opacity-60 dark:bg-surface dark:text-ink dark:shadow-black/10 dark:hover:bg-raised"
 >
 <ShoppingCart className="h-4 w-4" />
 <span>{busy ? t("addingToCart") : unavailable ? t("outOfStock") : !store?.ordersEnabled ? t("ordersUnavailable") : t("addToCart")}</span>
 </Button>
 </article>
 );
 })}
 </div>
 ) : null}
 </section>
 </main>
 </>
 );
}
