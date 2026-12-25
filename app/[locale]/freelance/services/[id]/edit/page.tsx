"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../../../components/freelance/FreelanceShell";
import BaseButton from "../../../../components/ui/BaseButton";
import { apiRequest } from "@/lib/api";
import { freelanceAreaClass, freelanceInputClass } from "@/lib/freelance";

const EditServicePage = () => {
 const t = useTranslations("Freelance");
 const params = useParams<{ id: string }>();
 const [title, setTitle] = useState("");
 const [description, setDescription] = useState("");
 const [price, setPrice] = useState("");
 const [deliveryDays, setDeliveryDays] = useState("");
 const [revisions, setRevisions] = useState("");
 const [status, setStatus] = useState("DRAFT");
 const [message, setMessage] = useState("");
 const [error, setError] = useState("");
 const [loaded, setLoaded] = useState(false);

 useEffect(() => {
 void apiRequest<{ service: { title: string; description: string; status: string; price: string; deliveryDays: number; revisions: number } }>(`/api/freelance/services/${params.id}`)
 .then((result) => {
 setTitle(result.service.title);
 setDescription(result.service.description);
 setPrice(result.service.price);
 setDeliveryDays(String(result.service.deliveryDays));
 setRevisions(String(result.service.revisions));
 setStatus(result.service.status);
 setLoaded(true);
 })
 .catch(() => {
 setError(t("loadFailed"));
 setLoaded(true);
 });
 }, [params.id, t]);

 return (
 <FreelanceShell requireAuth returnPath={`/freelance/services/${params.id}/edit`} title={t("editService")}>
 {!loaded ? <div className="h-32 animate-pulse bg-raised" /> : null}
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 {loaded && !error ? (
 <div className="grid gap-3 border border-line bg-surface p-5">
 <input className={freelanceInputClass} value={title} onChange={(e) => setTitle(e.target.value)} aria-label={t("title")} />
 <textarea className={freelanceAreaClass} value={description} onChange={(e) => setDescription(e.target.value)} aria-label={t("description")} />
 <input className={freelanceInputClass} value={price} onChange={(e) => setPrice(e.target.value)} aria-label={t("price")} />
 <input className={freelanceInputClass} value={deliveryDays} onChange={(e) => setDeliveryDays(e.target.value)} aria-label={t("deliveryDays")} />
 <input className={freelanceInputClass} value={revisions} onChange={(e) => setRevisions(e.target.value)} aria-label={t("revisions")} />
 <select className={freelanceInputClass} value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t("status")}>
 <option value="DRAFT">{t("draft")}</option>
 <option value="ACTIVE">{t("active")}</option>
 <option value="PAUSED">{t("paused")}</option>
 </select>
 <input
 type="file"
 accept="image/jpeg,image/png,image/webp"
 multiple
 aria-label={t("uploadImages")}
 onChange={(event) => {
 const files = event.target.files;
 if (!files?.length) return;
 const formData = new FormData();
 Array.from(files).forEach((file) => formData.append("images", file));
 void apiRequest(`/api/freelance/services/${params.id}/images`, { method: "POST", formData })
 .then(() => setMessage(t("saved")))
 .catch((err: Error) => setMessage(err.message));
 }}
 />
 <BaseButton onClick={() => {
 void apiRequest(`/api/freelance/services/${params.id}`, {
 method: "PATCH",
 body: { title, description, status, price: Number(price), deliveryDays: Number(deliveryDays), revisions: Number(revisions) },
 })
 .then(() => setMessage(t("saved")))
 .catch((err: Error) => setMessage(err.message));
 }}>{t("saveService")}</BaseButton>
 <BaseButton variant="outline" onClick={() => {
 void apiRequest(`/api/freelance/services/${params.id}`, { method: "DELETE" })
 .then(() => setMessage(t("deleted")))
 .catch((err: Error) => setMessage(err.message));
 }}>{t("deleteService")}</BaseButton>
 {message ? <p className="text-sm">{message}</p> : null}
 </div>
 ) : null}
 </FreelanceShell>
 );
};

export default EditServicePage;
