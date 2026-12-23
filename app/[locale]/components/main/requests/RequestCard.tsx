"use client";

import Image from "next/image";
import { CalendarDays, MapPin, Tag, UserRound } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { useCatalogLabel } from "@/lib/use-catalog-label";
import { formatPrice } from "@/lib/format-price";
import { assetUrl } from "@/lib/api";
import { isSafeImageSrc } from "@/lib/safe-href";
import { requestHref, type MarketplaceRequest } from "@/lib/requests";
import RequestStatusBadge from "./RequestStatusBadge";

const RequestCard = ({ request }: { request: MarketplaceRequest }) => {
 const t = useTranslations("Requests");
 const locale = useLocale();
 const catalogLabel = useCatalogLabel();
 const image = request.attachments[0]?.url;
 const imageSrc = image && isSafeImageSrc(assetUrl(image)) ? assetUrl(image) : "/placeholder.png";
 const ownerName = [request.owner?.firstName, request.owner?.lastName].filter(Boolean).join(" ");
 const published = new Date(request.createdAt);
 const publishedLabel = Number.isNaN(published.getTime())
 ? ""
 : new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(published);

 return (
 <BaseLink
 href={requestHref(request.id)}
 className="flex h-full flex-col overflow-hidden border border-line-accent bg-surface text-ink shadow-lg shadow-black/5 transition-colors hover:border-violet-500/40 dark:shadow-black/10"
 >
 <div className="relative aspect-video w-full overflow-hidden bg-raised">
 <Image src={imageSrc} alt={request.title} fill unoptimized className="object-cover" />
 </div>
 <div className="flex flex-1 flex-col gap-3 p-5">
 <div className="flex items-center justify-between gap-2">
 <span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">
 <Tag className="size-3.5 shrink-0" aria-hidden />
 <span className="truncate">{catalogLabel(request.category)}</span>
 </span>
 <RequestStatusBadge status={request.status} />
 </div>
 <div>
 <h2 className="line-clamp-2 text-xl font-bold tracking-tight text-ink">{request.title}</h2>
 <p className="mt-2 line-clamp-2 text-sm leading-6 text-subtle">{request.description}</p>
 </div>
 <p className="text-base font-semibold text-ink">
 <span dir="ltr">
 {formatPrice(request.budgetMin)} – {formatPrice(request.budgetMax)} {request.currency}
 </span>
 </p>
 <div className="mt-auto flex flex-col gap-2 border-t border-line pt-3 text-sm text-ink-secondary">
 <p className="flex items-center gap-1.5">
 <MapPin className="size-3.5 shrink-0" aria-hidden />
 <span className="truncate">
 {request.selectedCity}, {request.selectedCountry}
 </span>
 </p>
 <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-subtle">
 {ownerName ? (
 <span className="flex min-w-0 items-center gap-1.5">
 <UserRound className="size-3.5 shrink-0" aria-hidden />
 <span className="truncate">{ownerName}</span>
 </span>
 ) : null}
 {publishedLabel ? (
 <span className="flex items-center gap-1.5">
 <CalendarDays className="size-3.5 shrink-0" aria-hidden />
 {publishedLabel}
 </span>
 ) : null}
 </div>
 <p className="text-xs text-subtle">{t("views", { count: request.views })}</p>
 </div>
 </div>
 </BaseLink>
 );
};

export default RequestCard;
