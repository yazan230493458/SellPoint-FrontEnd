"use client";

import Image from "next/image";
import { Clock3, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import BaseLink from "../ui/BaseLink";
import { assetUrl } from "@/lib/api";
import { formatMoney } from "@/lib/format-price";
import { isSafeImageSrc } from "@/lib/safe-href";
import { categoryName, type FreelanceServiceCard } from "@/lib/freelance";

const ServiceCard = ({ service }: { service: FreelanceServiceCard }) => {
 const t = useTranslations("Freelance");
 const locale = useLocale();
 const image = service.imageUrl && isSafeImageSrc(assetUrl(service.imageUrl)) ? assetUrl(service.imageUrl) : "/placeholder.png";
 const seller = [service.seller.firstName, service.seller.lastName].filter(Boolean).join(" ");

 return (
 <BaseLink href={`/freelance/services/${service.id}`} className="flex h-full flex-col overflow-hidden border border-line-accent bg-surface text-ink shadow-lg shadow-black/5">
 <div className="relative aspect-video bg-raised">
 <Image src={image} alt={service.title} fill unoptimized className="object-cover" />
 </div>
 <div className="flex flex-1 flex-col gap-3 p-4">
 <p className="text-xs uppercase tracking-wider text-subtle">{categoryName(service.category, locale)}</p>
 <h2 className="text-base font-semibold">{service.title}</h2>
 <p className="text-sm text-ink-secondary">{seller || service.seller.username}</p>
 <div className="mt-auto flex items-center justify-between gap-2 text-sm">
 <span className="inline-flex items-center gap-1"><Star className="size-3.5" aria-hidden />{service.seller.averageRating}</span>
 <span className="inline-flex items-center gap-1"><Clock3 className="size-3.5" aria-hidden />{t("days", { count: service.deliveryDays })}</span>
 </div>
 <p className="font-semibold">{formatMoney(service.price, service.currency)}</p>
 </div>
 </BaseLink>
 );
};

export default ServiceCard;
