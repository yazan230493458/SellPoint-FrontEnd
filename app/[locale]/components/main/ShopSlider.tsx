"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { cssUrl, isSafeImageSrc } from "@/lib/safe-href";
import {
 ShoppingBag,
 ShoppingCart,
 ChevronLeft,
 ChevronRight,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import Button from "../ui/Button";

export type SliderProductConfig = {
 id: string;
 title: string;
 price: string | number;
 image?: string;
};

type ShopSliderProps = {
 buttonText?: string;
 sliderProducts?: SliderProductConfig[];
 onAddToCart?: (product: SliderProductConfig) => void;
 allowFallback?: boolean;
};

const fallbackProductIds = ["watch", "leatherBag", "earbuds"] as const;

const EmbeddedProductSlider: React.FC<{
 buttonText?: string;
 products?: SliderProductConfig[];
 onAddToCart?: (product: SliderProductConfig) => void;
 allowFallback?: boolean;
}> = ({
 buttonText,
 products,
 onAddToCart,
 allowFallback = false,
}) => {
 const t = useTranslations("Storefront");
 const [prevEl, setPrevEl] = useState<HTMLElement | null>(null);
 const [nextEl, setNextEl] = useState<HTMLElement | null>(null);
 const resolvedButtonText = buttonText || t("addToCart");
 const resolvedProducts =
 products && products.length > 0
 ? products
 : allowFallback
 ? fallbackProductIds.map((id, index) => ({
 id: `prod-${index + 1}`,
 title: t(id),
 price: ["199 SAR", "299 SAR", "149 SAR"][index],
 image: "/placeholder.png",
 }))
 : [];

 if (resolvedProducts.length === 0) {
 return (
 <p className="py-8 text-center text-sm text-subtle">{t("noProductsFound")}</p>
 );
 }

 return (
 <div className="w-full mx-auto py-2 relative group">
 <div className="flex items-center justify-between mb-6 px-1">
 <div className="flex items-center gap-3">
 <div className="p-2.5 bg-surface text-ink shadow-lg shadow-black/10">
 <ShoppingBag className="w-5 h-5 text-ink" />
 </div>
 <div>
 <span className="text-xs font-bold uppercase tracking-widest text-subtle dark:text-muted-ink">
 {t("handpicked")}
 </span>
 <h3 className="text-lg font-black text-ink">
 {t("featuredProducts")}
 </h3>
 </div>
 </div>

 <div className="flex items-center gap-2">
 <Button
 ref={setPrevEl}
 type="button"
 className="p-3 border border-line-accent bg-surface hover:bg-violet-500/10 text-ink transition-colors duration-200 shadow-lg shadow-black/5 dark:shadow-black/15 cursor-pointer"
 aria-label={t("previousSlide")}
 >
 <ChevronLeft className="w-4 h-4" />
 </Button>
 <Button
 ref={setNextEl}
 type="button"
 className="p-3 border border-line-accent bg-surface hover:bg-violet-500/10 text-ink transition-colors duration-200 shadow-lg shadow-black/5 dark:shadow-black/15 cursor-pointer"
 aria-label={t("nextSlide")}
 >
 <ChevronRight className="w-4 h-4" />
 </Button>
 </div>
 </div>

 <Swiper
 modules={[Pagination, Navigation, Autoplay]}
 autoplay={{ delay: 3500, disableOnInteraction: false }}
 spaceBetween={20}
 slidesPerView={1}
 navigation={{ prevEl, nextEl }}
 breakpoints={{
 640: { slidesPerView: 2 },
 1024: { slidesPerView: 3 },
 }}
 className="pb-6 pt-1"
 >
 {resolvedProducts.map((product) => (
 <SwiperSlide key={product.id}>
 <div className="p-5 bg-surface border border-line-accent flex flex-col justify-between shadow-lg shadow-black/5 dark:shadow-black/10 transition-colors duration-200 space-y-4 group/card h-full">
 <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
 {(() => {
 const safeImage = isSafeImageSrc(product.image) ? product.image : "/placeholder.png";
 if (safeImage.startsWith("data:image/")) {
 return (
 <div
 role="img"
 aria-label={product.title}
 className="absolute inset-0 h-full w-full bg-cover bg-center transition-transform duration-200 ease-in-out group-hover/card:scale-105"
 style={{ backgroundImage: cssUrl(safeImage) }}
 />
 );
 }
 return (
 <Image
 src={safeImage}
 alt={product.title}
 fill
 unoptimized
 className="object-cover group-hover/card:scale-105 transition-transform duration-200 ease-in-out"
 />
 );
 })()}
 </div>

 <div className="flex flex-col space-y-1 text-center">
 <h4
 className="text-base font-bold text-ink truncate"
 title={product.title}
 >
 {product.title}
 </h4>
 <p className="text-xl font-black text-ink tracking-tight">
 {product.price}
 </p>
 </div>

 <Button
 type="button"
 onClick={() => onAddToCart && onAddToCart(product)}
 className="w-full py-2.5 px-5 bg-surface text-ink dark:bg-surface dark:text-ink hover:bg-raised dark:hover:bg-raised font-semibold text-sm transition-colors duration-200 ease-in-out shadow-lg shadow-black/5 dark:shadow-black/10 flex items-center justify-center gap-2 cursor-pointer"
 >
 <ShoppingCart className="w-4 h-4" />
 <span>{resolvedButtonText}</span>
 </Button>
 </div>
 </SwiperSlide>
 ))}
 </Swiper>
 </div>
 );
};

const ShopSlider: React.FC<ShopSliderProps> = ({
 buttonText,
 sliderProducts,
 onAddToCart,
 allowFallback = false,
}) => {
 return (
 <div className="p-6 md:p-8 bg-surface border border-line-accent shadow-lg shadow-black/5 dark:shadow-black/10 transition-colors duration-200">
 <EmbeddedProductSlider
 buttonText={buttonText}
 products={sliderProducts}
 onAddToCart={onAddToCart}
 allowFallback={allowFallback}
 />
 </div>
 );
};

export default ShopSlider;
