"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../../../components/freelance/FreelanceShell";
import BaseButton from "../../../../components/ui/BaseButton";
import { apiRequest } from "@/lib/api";
import { freelanceAreaClass, freelanceInputClass } from "@/lib/freelance";

const EditProjectPage = () => {
 const t = useTranslations("Freelance");
 const params = useParams<{ id: string }>();
 const [title, setTitle] = useState("");
 const [description, setDescription] = useState("");
 const [budgetMin, setBudgetMin] = useState("");
 const [budgetMax, setBudgetMax] = useState("");
 const [durationDays, setDurationDays] = useState("");
 const [skills, setSkills] = useState("");
 const [message, setMessage] = useState("");
 const [error, setError] = useState("");
 const [loaded, setLoaded] = useState(false);

 useEffect(() => {
 void apiRequest<{ project: { title: string; description: string; budgetMin: string; budgetMax: string; durationDays: number; skills: string[] } }>(`/api/freelance/projects/${params.id}`)
 .then((result) => {
 setTitle(result.project.title);
 setDescription(result.project.description);
 setBudgetMin(result.project.budgetMin);
 setBudgetMax(result.project.budgetMax);
 setDurationDays(String(result.project.durationDays));
 setSkills(result.project.skills.join(", "));
 setLoaded(true);
 })
 .catch(() => {
 setError(t("loadFailed"));
 setLoaded(true);
 });
 }, [params.id, t]);

 return (
 <FreelanceShell requireAuth returnPath={`/freelance/projects/${params.id}/edit`} title={t("editProject")}>
 {!loaded ? <div className="h-32 animate-pulse bg-raised" /> : null}
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 {loaded && !error ? (
 <div className="grid gap-3 border border-line bg-surface p-5">
 <input className={freelanceInputClass} value={title} onChange={(e) => setTitle(e.target.value)} aria-label={t("title")} />
 <textarea className={freelanceAreaClass} value={description} onChange={(e) => setDescription(e.target.value)} aria-label={t("description")} />
 <input className={freelanceInputClass} value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} aria-label={t("budgetMin")} />
 <input className={freelanceInputClass} value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} aria-label={t("budgetMax")} />
 <input className={freelanceInputClass} value={durationDays} onChange={(e) => setDurationDays(e.target.value)} aria-label={t("deliveryDays")} />
 <input className={freelanceInputClass} value={skills} onChange={(e) => setSkills(e.target.value)} aria-label={t("skillsHint")} />
 <input type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label={t("uploadImages")} onChange={(event) => {
 const files = event.target.files;
 if (!files?.length) return;
 const formData = new FormData();
 Array.from(files).forEach((file) => formData.append("images", file));
 void apiRequest(`/api/freelance/projects/${params.id}/attachments`, { method: "POST", formData })
 .then(() => setMessage(t("saved")))
 .catch((err: Error) => setMessage(err.message));
 }} />
 <BaseButton onClick={() => {
 void apiRequest(`/api/freelance/projects/${params.id}`, {
 method: "PATCH",
 body: {
 title,
 description,
 budgetMin: Number(budgetMin),
 budgetMax: Number(budgetMax),
 durationDays: Number(durationDays),
 skills: skills.split(",").map((item) => item.trim()).filter(Boolean),
 },
 })
 .then(() => setMessage(t("saved")))
 .catch((err: Error) => setMessage(err.message));
 }}>{t("save")}</BaseButton>
 {message ? <p>{message}</p> : null}
 </div>
 ) : null}
 </FreelanceShell>
 );
};

export default EditProjectPage;
