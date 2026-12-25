"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import FreelanceShell from "../../../components/freelance/FreelanceShell";
import ServiceCard from "../../../components/freelance/ServiceCard";
import BaseButton from "../../../components/ui/BaseButton";
import BaseLink from "../../../components/ui/BaseLink";
import { apiRequest, assetUrl } from "@/lib/api";
import { loginHref } from "@/lib/auth-return";
import { formatMoney } from "@/lib/format-price";
import { isSafeImageSrc } from "@/lib/safe-href";
import { useSessionGate } from "@/lib/use-hydrated";
import { freelanceAreaClass, type FreelanceServiceCard } from "@/lib/freelance";

type Detail = {
 id: number;
 title: string;
 description: string;
 deliverables: string;
 requirements: string;
 price: string;
 currency: string;
 deliveryDays: number;
 revisions: number;
 images: Array<{ id: number; url: string }>;
 packages: Array<{ id: number; name: string; price: string; deliveryDays: number; revisions: number }>;
 seller: { username: string | null; firstName: string; lastName: string; averageRating: string };
 isOwner: boolean;
 isFavorite: boolean;
};

const ServiceDetailPage = () => {
 const t = useTranslations("Freelance");
 const params = useParams<{ id: string }>();
 const router = useRouter();
 const { isAuthenticated } = useSessionGate();
 const [service, setService] = useState<Detail | null>(null);
 const [related, setRelated] = useState<FreelanceServiceCard[]>([]);
 const [reviews, setReviews] = useState<Array<{ id: number; rating: number; text: string; reply: string }>>([]);
 const [packageId, setPackageId] = useState<number | null>(null);
 const [requirements, setRequirements] = useState("");
 const [error, setError] = useState("");
 const [busy, setBusy] = useState(false);

 const load = () => {
 void apiRequest<{ service: Detail; related: FreelanceServiceCard[]; reviews: Array<{ id: number; rating: number; text: string; reply: string }> }>(`/api/freelance/services/${params.id}`)
 .then((result) => {
 setService(result.service);
 setRelated(result.related);
 setReviews(result.reviews);
 setPackageId(result.service.packages[0]?.id ?? null);
 })
 .catch(() => setError(t("loadFailed")));
 };

 useEffect(() => {
 void apiRequest<{ service: Detail; related: FreelanceServiceCard[]; reviews: Array<{ id: number; rating: number; text: string; reply: string }> }>(`/api/freelance/services/${params.id}`)
 .then((result) => {
 setService(result.service);
 setRelated(result.related);
 setReviews(result.reviews);
 setPackageId(result.service.packages[0]?.id ?? null);
 })
 .catch(() => setError(t("loadFailed")));
 }, [params.id, t]);

 const purchase = async () => {
 if (!isAuthenticated) {
 router.push(loginHref(`/freelance/services/${params.id}`));
 return;
 }
 setBusy(true);
 try {
 const created = await apiRequest<{ order: { id: number } }>("/api/freelance/orders", {
 method: "POST",
 body: { serviceId: Number(params.id), packageId, requirements },
 });
 router.push(`/freelance/orders/${created.order.id}`);
 } catch (err) {
 setError(err instanceof Error ? err.message : t("saveFailed"));
 } finally {
 setBusy(false);
 }
 };

 if (!service) {
 return <FreelanceShell title={t("services")}>{error || <div className="h-40 animate-pulse border border-line bg-raised" />}</FreelanceShell>;
 }

 const image = service.images[0]?.url && isSafeImageSrc(assetUrl(service.images[0].url)) ? assetUrl(service.images[0].url) : "/placeholder.png";

 return (
 <FreelanceShell title={service.title} subtitle={formatMoney(service.price, service.currency)}>
 <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
 <div className="flex flex-col gap-4">
 <div className="relative aspect-video border border-line bg-raised">
 <Image src={image} alt={service.title} fill unoptimized className="object-cover" />
 </div>
 <p className="whitespace-pre-wrap text-sm leading-7">{service.description}</p>
 <p className="text-sm"><strong>{t("deliverables")}:</strong> {service.deliverables}</p>
 <p className="text-sm"><strong>{t("requirements")}:</strong> {service.requirements}</p>
 <div className="flex flex-col gap-2">
 {reviews.map((review) => (
 <article key={review.id} className="border border-line p-3 text-sm">
 <p>{review.rating} / 5</p>
 <p>{review.text}</p>
 {review.reply ? <p className="text-ink-secondary">{review.reply}</p> : null}
 </article>
 ))}
 </div>
 </div>
 <aside className="flex flex-col gap-3 border border-line bg-surface p-5">
 <p>{service.seller.firstName} {service.seller.lastName}</p>
 {service.seller.username ? <BaseLink href={`/freelance/freelancers/${service.seller.username}`}>{t("viewProfile")}</BaseLink> : null}
 <p>{t("days", { count: service.deliveryDays })}</p>
 {service.packages.map((item) => (
 <BaseButton key={item.id} variant={packageId === item.id ? "default" : "outline"} onClick={() => setPackageId(item.id)}>
 {item.name} · {formatMoney(item.price, service.currency)}
 </BaseButton>
 ))}
 {!service.isOwner ? (
 <>
 <textarea className={freelanceAreaClass} value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder={t("orderRequirements")} />
 <BaseButton loading={busy} onClick={() => void purchase()}>{t("purchase")}</BaseButton>
 <BaseButton variant="outline" onClick={() => {
 if (!isAuthenticated) { router.push(loginHref(`/freelance/services/${params.id}`)); return; }
 void apiRequest(`/api/freelance/services/${params.id}/favorite`, { method: "POST" }).then(load);
 }}>{service.isFavorite ? t("unfavorite") : t("favorite")}</BaseButton>
 </>
 ) : (
 <BaseLink href={`/freelance/services/${service.id}/edit`}>{t("editService")}</BaseLink>
 )}
 {error ? <p className="text-sm text-red-500">{error}</p> : null}
 </aside>
 </div>
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
 {related.map((item) => <ServiceCard key={item.id} service={item} />)}
 </div>
 </FreelanceShell>
 );
};

export default ServiceDetailPage;
