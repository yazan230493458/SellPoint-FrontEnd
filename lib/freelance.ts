export type FreelanceCategory = {
 id: number;
 slug: string;
 nameEn: string;
 nameAr: string;
 parentId: number | null;
 children?: FreelanceCategory[];
};

export type FreelanceSeller = {
 id: number;
 username: string | null;
 firstName: string;
 lastName: string;
 avatarUrl: string | null;
 title: string;
 availability: string;
 averageRating: string;
 reviewCount: number;
 completedOrders: number;
};

export type FreelanceServiceCard = {
 id: number;
 title: string;
 price: string;
 currency: string;
 deliveryDays: number;
 isFeatured?: boolean;
 views?: number;
 createdAt?: string;
 imageUrl: string | null;
 category: FreelanceCategory;
 seller: FreelanceSeller;
};

export type FreelanceProjectCard = {
 id: number;
 title: string;
 budgetMin: string;
 budgetMax: string;
 currency: string;
 durationDays: number;
 status: string;
 views?: number;
 createdAt?: string;
 proposalCount: number;
 category: FreelanceCategory;
 skills: string[];
};

export const freelanceChatHref = (
 viewerUsername: string,
 partnerUsername?: string | null,
 context?: { serviceOrderId?: number; projectId?: number },
) => {
 if (!viewerUsername || !partnerUsername) return "";
 const params = new URLSearchParams({ with: partnerUsername });
 if (context?.serviceOrderId) params.set("serviceOrderId", String(context.serviceOrderId));
 if (context?.projectId) params.set("projectId", String(context.projectId));
 return `/my-chat/${encodeURIComponent(viewerUsername)}?${params.toString()}`;
};

export const freelanceStatusKey = (status: string) => {
  const keys: Record<string, string> = {
    PENDING_PAYMENT: "statusPendingPayment",
    PAID: "statusPaid",
    IN_PROGRESS: "statusInProgress",
    DELIVERED: "statusDelivered",
    REVISION_REQUESTED: "statusRevision",
    COMPLETED: "statusCompleted",
    CANCELLED: "statusCancelled",
    REFUNDED: "statusRefunded",
    DISPUTED: "statusDisputed",
    DRAFT: "draft",
    ACTIVE: "active",
    PAUSED: "paused",
    PUBLISHED: "statusPublished",
    RECEIVING_PROPOSALS: "statusReceiving",
    PENDING: "statusPending",
    ACCEPTED: "statusAccepted",
    REJECTED: "statusRejected",
    WITHDRAWN: "statusWithdrawn",
    FUNDED: "statusFunded",
    APPROVED: "statusApproved",
  };
  return keys[status] ?? "";
};

export const categoryName = (category: FreelanceCategory, locale: string) =>
 locale.startsWith("ar") ? category.nameAr : category.nameEn;

export const freelanceInputClass =
 "h-11 w-full rounded-none border border-line bg-surface px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-violet-400";

export const freelanceAreaClass =
 "min-h-28 w-full rounded-none border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-violet-400";
