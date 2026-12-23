export type MarketplaceRequestStatus = "OPEN" | "CLOSED" | "FULFILLED" | "CANCELLED";
export type RequestOfferStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN";

export type RequestOwner = {
 id: number;
 username: string | null;
 firstName: string;
 lastName: string;
 avatarUrl: string | null;
 evaluation: number;
};

export type RequestAttachment = {
 id: number;
 url: string;
 sortOrder: number;
 createdAt: string;
};

export type MarketplaceRequest = {
 id: number;
 userId: number;
 title: string;
 description: string;
 requirements: string;
 category: string;
 selectedCountry: string;
 selectedRegion: string;
 selectedCity: string;
 budgetMin: string;
 budgetMax: string;
 currency: string;
 status: MarketplaceRequestStatus;
 acceptedOfferId: number | null;
 views: number;
 createdAt: string;
 updatedAt: string;
 isOwner: boolean;
 owner: RequestOwner | null;
 attachments: RequestAttachment[];
 offerCount?: number;
 myOffer?: {
 id: number;
 amount: string;
 description: string;
 estimatedTime: string;
 status: RequestOfferStatus;
 } | null;
};

export type RequestOffer = {
 id: number;
 requestId: number;
 sellerId: number;
 amount: string;
 description: string;
 estimatedTime: string;
 status: RequestOfferStatus;
 createdAt: string;
 updatedAt: string;
 seller: {
 id: number;
 username: string | null;
 firstName: string;
 lastName: string;
 avatarUrl: string | null;
 } | null;
 request: {
 id: number;
 title: string;
 status: MarketplaceRequestStatus;
 userId: number;
 currency: string;
 } | null;
};

export const REQUEST_CURRENCIES = ["SAR", "USD", "EUR", "AED", "EGP", "KWD", "BHD", "QAR", "OMR"] as const;

export const requestHref = (id: number) => `/requests/${id}`;
