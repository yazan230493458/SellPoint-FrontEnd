"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../components/freelance/FreelanceShell";
import BaseLink from "../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { formatMoney } from "@/lib/format-price";
import { freelanceStatusKey } from "@/lib/freelance";

type Service = { id: number; title: string; status: string; price: string; deliveryDays: number };

const MyServicesPage = () => {
 const t = useTranslations("Freelance");
 const [services, setServices] = useState<Service[]>([]);
 const [error, setError] = useState("");
 const [loaded, setLoaded] = useState(false);

 useEffect(() => {
 void apiRequest<{ services: Service[] }>("/api/freelance/services/mine")
 .then((result) => {
 setServices(result.services);
 setError("");
 setLoaded(true);
 })
 .catch(() => {
 setError(t("loadFailed"));
 setLoaded(true);
 });
 }, [t]);

 const statusText = (status: string) => {
 const key = freelanceStatusKey(status);
 return key ? t(key) : status;
 };

 return (
 <FreelanceShell requireAuth returnPath="/freelance/my-services" title={t("myServices")}>
 <div className="flex justify-end">
 <BaseLink href="/freelance/services/new" className="border border-violet-500 bg-violet-600 px-4 py-2 text-sm text-white">{t("createService")}</BaseLink>
 </div>
 {!loaded ? <div className="h-32 animate-pulse bg-raised" /> : null}
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 {loaded && !error && services.length === 0 ? <p className="border border-line bg-surface p-6 text-sm">{t("emptyMyServices")}</p> : null}
 <div className="grid gap-3">
 {services.map((service) => (
 <BaseLink key={service.id} href={`/freelance/services/${service.id}/edit`} className="flex items-center justify-between border border-line bg-surface p-4">
 <span>{service.title}</span>
 <span className="text-sm">{statusText(service.status)} · {formatMoney(service.price)} · {t("days", { count: service.deliveryDays })}</span>
 </BaseLink>
 ))}
 </div>
 </FreelanceShell>
 );
};

export default MyServicesPage;
