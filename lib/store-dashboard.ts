import { formatMoney } from "@/lib/format-price";

export type StoreProduct = {
 id: number;
 storeId: number;
 title: string;
 description: string;
 price: string;
 imageUrl: string;
 quantity: number;
 views: number;
 isActive: boolean;
 createdAt?: string;
 updatedAt?: string;
};

export type StoreOrderItem = {
 productId: number;
 title: string;
 quantity: number;
 unitPrice: string;
};

export type StoreOrder = {
 id: number;
 status: "PENDING" | "CONFIRMED" | "FULFILLED" | "CANCELLED" | string;
 total: string;
 createdAt: string;
 buyer?: { id: number; username: string };
 items: StoreOrderItem[];
};

export type StoreEntitlements = {
 family?: string;
 planName?: string;
 inventory: boolean;
 orders: boolean;
 salesReports: boolean;
 analytics?: boolean;
};

export type StoreAnalytics = {
 store: { id: number; storeName: string };
 products: Array<{
 id: number;
 title: string;
 price: string;
 quantity: number;
 views: number;
 }>;
 sales: {
 orderCount: number;
 fulfilledCount: number;
 revenue: string;
 pendingCount: number;
 };
 orders: Array<{
 id: number;
 status: string;
 total: string;
 createdAt: string;
 items: StoreOrderItem[];
 }>;
};

export type StoreCustomer = {
 id: number;
 username: string;
 orderCount: number;
 totalSpent: number;
 lastOrderAt: string;
};

export const LOW_STOCK_THRESHOLD = 5;

export const formatStoreDate = (value: string | null | undefined, locale: string) => {
 if (!value) return "—";
 const date = new Date(value);
 if (Number.isNaN(date.getTime())) return "—";
 return new Intl.DateTimeFormat(locale, {
 year: "numeric",
 month: "short",
 day: "numeric",
 }).format(date);
};

export const formatStoreMoney = (value: string | number | null | undefined) => {
 if (value === null || value === undefined || value === "") return "—";
 return formatMoney(value) || "—";
};

export const confirmedSalesRevenue = (
 orders: Array<{ total: string; status: string }>,
) =>
 orders
 .filter((order) => order.status === "CONFIRMED" || order.status === "FULFILLED")
 .reduce((sum, order) => sum + (Number(order.total) || 0), 0);

export const customersFromOrders = (orders: StoreOrder[]): StoreCustomer[] => {
 const map = new Map<number, StoreCustomer>();
 for (const order of orders) {
 const buyer = order.buyer;
 if (!buyer) continue;
 const current = map.get(buyer.id) ?? {
 id: buyer.id,
 username: buyer.username,
 orderCount: 0,
 totalSpent: 0,
 lastOrderAt: order.createdAt,
 };
 current.orderCount += 1;
 if (order.status !== "CANCELLED") {
 current.totalSpent += Number(order.total) || 0;
 }
 if (new Date(order.createdAt).getTime() > new Date(current.lastOrderAt).getTime()) {
 current.lastOrderAt = order.createdAt;
 }
 map.set(buyer.id, current);
 }
 return [...map.values()].sort((a, b) => b.orderCount - a.orderCount);
};

export const ordersByDay = (orders: Array<{ createdAt: string; total: string; status: string }>) => {
 const map = new Map<string, { date: string; orders: number; revenue: number }>();
 for (const order of orders) {
 const date = order.createdAt.slice(0, 10);
 const current = map.get(date) ?? { date, orders: 0, revenue: 0 };
 current.orders += 1;
 if (order.status === "CONFIRMED" || order.status === "FULFILLED") {
 current.revenue += Number(order.total) || 0;
 }
 map.set(date, current);
 }
 return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
};

export const soldQuantities = (orders: StoreOrder[]) => {
 const map = new Map<number, { productId: number; title: string; quantity: number; revenue: number }>();
 for (const order of orders) {
 if (order.status === "CANCELLED") continue;
 for (const item of order.items) {
 const current = map.get(item.productId) ?? {
 productId: item.productId,
 title: item.title,
 quantity: 0,
 revenue: 0,
 };
 current.quantity += item.quantity;
 current.revenue += (Number(item.unitPrice) || 0) * item.quantity;
 map.set(item.productId, current);
 }
 }
 return [...map.values()].sort((a, b) => b.quantity - a.quantity);
};
