"use client";

import React from "react";
import Image from "next/image";
import { ShoppingBasket, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatMoney, formatPrice } from "@/lib/format-price";
import { CartItem } from "@/lib/store-editor.types";
import Button from "../ui/Button";

type ShoppingCartPanelProps = {
 isOpen: boolean;
 onClose: () => void;
 cartItems: CartItem[];
 totalCartCount: number;
 totalCartPrice: number;
 onUpdateQty: (id: number, delta: number) => void;
 onCheckout: () => void;
};

export const ShoppingCartPanel: React.FC<ShoppingCartPanelProps> = ({
 isOpen,
 onClose,
 cartItems,
 totalCartCount,
 totalCartPrice,
 onUpdateQty,
 onCheckout,
}) => {
 const t = useTranslations("Storefront");

 if (!isOpen) return null;

 return (
 <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs transition-opacity duration-200">
 <div className="w-full max-w-md bg-surface h-full p-6 shadow-lg flex flex-col justify-between border-l border-line-accent">
 <div className="flex flex-col space-y-6">
 <div className="flex items-center justify-between pb-4 border-b border-line">
 <div className="flex items-center gap-2">
 <ShoppingBasket className="w-5 h-5 text-ink" />
 <h3 className="text-lg font-bold text-ink">
 {t("shoppingCart", { count: totalCartCount })}
 </h3>
 </div>
 <Button
 type="button"
 onClick={onClose}
 aria-label={t("closeCart")}
 className="p-2 hover:bg-violet-500/10 cursor-pointer"
 >
 <X className="w-5 h-5" />
 </Button>
 </div>

 <div className="flex flex-col space-y-4 max-h-[60vh] overflow-y-auto pr-1">
 {cartItems.length === 0 ? (
 <div className="text-center py-12 text-subtle dark:text-muted-ink text-sm">
 {t("emptyCart")}
 </div>
 ) : (
 cartItems.map((item) => (
 <div
 key={item.id}
 className="flex items-center justify-between p-3.5 bg-surface dark:bg-raised border border-line-accent shadow-sm"
 >
 <div className="flex items-center gap-3">
 <div className="relative w-12 h-12 overflow-hidden bg-surface shrink-0 border border-line-accent">
 <Image
 src={item.image}
 alt={item.title}
 fill
 className="object-cover"
 />
 </div>
 <div className="flex flex-col">
 <span className="text-xs font-bold text-ink truncate max-w-36">
 {item.title}
 </span>
 <span className="text-xs font-bold text-subtle dark:text-muted-ink">
 {formatMoney(item.price)}
 </span>
 </div>
 </div>

 <div className="flex items-center gap-2 bg-surface p-1 border border-line-accent">
 <Button
 type="button"
 onClick={() => onUpdateQty(item.id, -1)}
 aria-label={t("decreaseQuantity")}
 className="w-6 h-6 bg-surface text-xs font-bold cursor-pointer"
 >
 -
 </Button>
 <span className="text-xs font-bold px-1">
 {item.quantity}
 </span>
 <Button
 type="button"
 onClick={() => onUpdateQty(item.id, 1)}
 aria-label={t("increaseQuantity")}
 className="w-6 h-6 bg-surface text-xs font-bold cursor-pointer"
 >
 +
 </Button>
 </div>
 </div>
 ))
 )}
 </div>
 </div>

 <div className="pt-4 border-t border-line space-y-4">
 <div className="flex items-center justify-between text-base font-bold">
 <span>{t("totalAmount")}</span>
 <span>{formatMoney(totalCartPrice)}</span>
 </div>
 <Button
 type="button"
 onClick={onCheckout}
 className="w-full py-2.5 px-5 bg-surface text-ink dark:bg-surface dark:text-ink hover:bg-raised dark:hover:bg-raised font-semibold text-sm shadow-lg cursor-pointer"
 >
 {t("checkoutNow", { price: formatPrice(totalCartPrice) })}
 </Button>
 </div>
 </div>
 </div>
 );
};
