"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import FreelanceShell from "../../../components/freelance/FreelanceShell";
import BaseButton from "../../../components/ui/BaseButton";
import { apiRequest } from "@/lib/api";
import { loginHref } from "@/lib/auth-return";
import { useSessionGate } from "@/lib/use-hydrated";
import { categoryName, freelanceAreaClass, freelanceInputClass, type FreelanceCategory } from "@/lib/freelance";

const NewProjectPage = () => {
 const t = useTranslations("Freelance");
 const locale = useLocale();
 const router = useRouter();
 const { pending, isAuthenticated } = useSessionGate();
 const [categories, setCategories] = useState<FreelanceCategory[]>([]);
 const [error, setError] = useState("");
 const [form, setForm] = useState({ title: "", description: "", categoryId: "", budgetMin: "", budgetMax: "", durationDays: "7", skills: "" });

 useEffect(() => {
 if (!pending && !isAuthenticated) router.replace(loginHref("/freelance/projects/new"));
 }, [pending, isAuthenticated, router]);

 useEffect(() => {
 void apiRequest<{ categories: FreelanceCategory[] }>("/api/freelance/categories").then((result) => {
 setCategories(result.categories.flatMap((category) => [category, ...(category.children ?? [])]));
 });
 }, []);

 return (
 <FreelanceShell requireAuth returnPath="/freelance/projects/new" title={t("publishProject")}>
 <div className="grid gap-3 border border-line bg-surface p-5">
 <input className={freelanceInputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={t("title")} />
 <textarea className={freelanceAreaClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder={t("description")} />
 <select className={freelanceInputClass} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
 <option value="">{t("category")}</option>
 {categories.map((category) => <option key={category.id} value={category.id}>{categoryName(category, locale)}</option>)}
 </select>
 <input className={freelanceInputClass} value={form.budgetMin} onChange={(e) => setForm({ ...form, budgetMin: e.target.value })} placeholder={t("budgetMin")} />
 <input className={freelanceInputClass} value={form.budgetMax} onChange={(e) => setForm({ ...form, budgetMax: e.target.value })} placeholder={t("budgetMax")} />
 <input className={freelanceInputClass} value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })} placeholder={t("deliveryDays")} />
 <input className={freelanceInputClass} value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder={t("skillsHint")} />
 {error ? <p className="text-sm text-red-500">{error}</p> : null}
 <BaseButton onClick={() => {
 void apiRequest<{ project: { id: number } }>("/api/freelance/projects", {
 method: "POST",
 body: {
 title: form.title,
 description: form.description,
 categoryId: Number(form.categoryId),
 budgetMin: Number(form.budgetMin),
 budgetMax: Number(form.budgetMax),
 durationDays: Number(form.durationDays),
 skills: form.skills.split(",").map((item) => item.trim()).filter(Boolean),
 publish: true,
 },
 }).then((result) => router.push(`/freelance/projects/${result.project.id}`))
 .catch((err: Error) => setError(err.message));
 }}>{t("publishProject")}</BaseButton>
 </div>
 </FreelanceShell>
 );
};

export default NewProjectPage;
