import type { ActiveStore, StoreFormData } from "@/store/store.store";
import type { ApiAd } from "@/lib/ads";

export type ApiStore = {
 id: number;
 userId: number;
 username: string;
 storeName: string;
 mobileNumber: string;
 selectedCountry: string;
 selectedCity: string;
 description: string;
 categories: string[];
 websiteUrl: string | null;
 supportEmail: string | null;
 image: string | null;
 mainImageIndex: number | null;
 preferredContactMethod: string | null;
 paymentMethods: string[];
 acceptTerms: boolean;
 isActive?: boolean;
 inventoryEnabled?: boolean;
 ordersEnabled?: boolean;
 sections: ActiveStore["sections"];
 createdAt?: string;
 updatedAt?: string;
};

export type ApiSearchStore = {
 id: number;
 userId: number;
 username: string;
 storeName: string;
 selectedCountry: string;
 selectedCity: string;
 description: string;
 categories: string[];
 image: string | null;
 createdAt?: string;
};

export type ApiSearchResult =
 | { kind: "ad"; ad: ApiAd }
 | { kind: "store"; store: ApiSearchStore };

export const decodeStoreRouteParam = (value: string) => {
 try {
 return decodeURIComponent(value);
 } catch {
 return value;
 }
};

export const storePageHref = (storeName: string) =>
 `/stores/${encodeURIComponent(storeName.trim())}`;

export const storeDesignHref = (storeName: string) =>
 `${storePageHref(storeName)}/design`;

export const storeDashboardHref = (
 storeName: string,
 section = "",
) => {
 const base = storePageHref(storeName);
 const clean = section.replace(/^\/+|\/+$/g, "");
 return clean ? `${base}/${clean}` : base;
};

export const storefrontHref = (storeName: string) =>
 `/search/store/${encodeURIComponent(storeName.trim())}`;

export const apiStoreToActive = (store: ApiStore): ActiveStore => ({
 id: store.id,
 username: store.username,
 isActive: store.isActive !== false,
 step1: {
 storeName: typeof store.storeName === "string" ? store.storeName.trim() : "",
 mobileNumber: store.mobileNumber,
 selectedCountry: store.selectedCountry,
 selectedCity: store.selectedCity,
 description: store.description,
 },
 step2: {
 categories: store.categories,
 mainImageIndex: store.mainImageIndex,
 websiteUrl: store.websiteUrl ?? "",
 supportEmail: store.supportEmail ?? "",
 image: store.image ?? "",
 },
 step3: {
 preferredContactMethod: store.preferredContactMethod,
 paymentMethods: store.paymentMethods,
 acceptTerms: store.acceptTerms,
 },
 sections: Array.isArray(store.sections) ? store.sections : [],
});

export const storeFormToApi = (form: StoreFormData) => ({
 storeName: form.step1.storeName.trim(),
 mobileNumber: form.step1.mobileNumber.trim(),
 selectedCountry: form.step1.selectedCountry ?? "",
 selectedCity: form.step1.selectedCity ?? "",
 description: form.step1.description.trim(),
 categories: form.step2.categories,
 websiteUrl: form.step2.websiteUrl,
 supportEmail: form.step2.supportEmail,
 image: form.step2.image,
 mainImageIndex: form.step2.mainImageIndex ?? 0,
 preferredContactMethod: form.step3.preferredContactMethod,
 paymentMethods: form.step3.paymentMethods,
 acceptTerms: true as const,
});
