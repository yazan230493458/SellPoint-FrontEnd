import { create } from "zustand";
import type { CartItem } from "@/lib/store-editor.types";

export type CartProductInput = {
 id: number | string;
 title: string;
 price: string | number;
 image?: string;
 quantity?: number;
};

type CartState = {
 carts: Record<string, CartItem[]>;
 addItem: (storeKey: string, product: CartProductInput) => boolean;
 updateQty: (storeKey: string, id: number, delta: number) => void;
 clear: (storeKey: string) => void;
};

const EMPTY_CART: CartItem[] = [];

export const cartItemsFor = (
 carts: Record<string, CartItem[]>,
 storeKey: string,
) => (storeKey ? carts[storeKey] ?? EMPTY_CART : EMPTY_CART);

export const useCartStore = create<CartState>((set, get) => ({
 carts: {},
 addItem: (storeKey, product) => {
 if (!storeKey) return false;
 const productId = Number(product.id);
 if (!Number.isInteger(productId)) return false;

 const numericPrice =
 parseFloat(String(product.price).replace(/[^0-9.]/g, "")) || 100;
 const current = get().carts[storeKey] ?? [];
 const existing = current.find((item) => item.id === productId);
 const nextQuantity = (existing?.quantity ?? 0) + 1;
 if (
 typeof product.quantity === "number" &&
 product.quantity >= 0 &&
 nextQuantity > product.quantity
 ) {
 return false;
 }

 const nextItems = existing
 ? current.map((item) =>
 item.id === productId
 ? { ...item, quantity: item.quantity + 1 }
 : item,
 )
 : [
 ...current,
 {
 id: productId,
 title: product.title,
 price: numericPrice,
 image: product.image || "/placeholder.png",
 quantity: 1,
 },
 ];

 set({ carts: { ...get().carts, [storeKey]: nextItems } });
 return true;
 },
 updateQty: (storeKey, id, delta) => {
 if (!storeKey) return;
 const current = get().carts[storeKey] ?? [];
 const nextItems = current
 .map((item) =>
 item.id === id ? { ...item, quantity: item.quantity + delta } : item,
 )
 .filter((item) => item.quantity > 0);
 set({ carts: { ...get().carts, [storeKey]: nextItems } });
 },
 clear: (storeKey) => {
 if (!storeKey) return;
 set({ carts: { ...get().carts, [storeKey]: [] } });
 },
}));
