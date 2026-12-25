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

const CreateServicePage = () => {
 const t = useTranslations("Freelance");
 const locale = useLocale();
 const router = useRouter();
 const { pending, isAuthenticated } = useSessionGate();
 const [categories, setCategories] = useState<FreelanceCategory[]>([]);
 const [error, setError] = useState("");
 const [saving, setSaving] = useState(false);
 const [form, setForm] = useState({
 title: "",
 description: "",
 deliverables: "",
 requirements: "",
 categoryId: "",
 price: "",
 deliveryDays: "3",
 revisions: "1",
 status: "ACTIVE",
 upgradeName: "",
 upgradePrice: "",
 });

 useEffect(() => {
 if (!pending && !isAuthenticated) router.replace(loginHref("/freelance/services/new"));
 }, [pending, isAuthenticated, router]);

 useEffect(() => {
 void apiRequest<{ categories: FreelanceCategory[] }>("/api/freelance/categories").then((result) => {
 setCategories(result.categories.flatMap((category) => [category, ...(category.children ?? [])]));
 });
 }, []);

 const submit = async () => {
 setSaving(true);
 setError("");
 try {
 const created = await apiRequest<{ service: { id: number } }>("/api/freelance/services", {
 method: "POST",
 body: {
 title: form.title,
 description: form.description,
 deliverables: form.deliverables,
 requirements: form.requirements,
 categoryId: Number(form.categoryId),
 price: Number(form.price),
 deliveryDays: Number(form.deliveryDays),
 revisions: Number(form.revisions),
 status: form.status,
 packages: form.upgradeName && form.upgradePrice
 ? [{ name: form.upgradeName, description: form.upgradeName, price: Number(form.upgradePrice), deliveryDays: Number(form.deliveryDays), revisions: Number(form.revisions) }]
 : [],
 },
 });
 router.push(`/freelance/services/${created.service.id}/edit`);
 } catch (err) {
 setError(err instanceof Error ? err.message : t("saveFailed"));
 } finally {
 setSaving(false);
 }
 };

 return (
 <FreelanceShell requireAuth returnPath="/freelance/services/new" title={t("createService")} subtitle={t("createServiceSubtitle")}>
 <div className="grid gap-3 border border-line bg-surface p-5">
 <input className={freelanceInputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={t("title")} />
 <textarea className={freelanceAreaClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder={t("description")} />
 <textarea className={freelanceAreaClass} value={form.deliverables} onChange={(e) => setForm({ ...form, deliverables: e.target.value })} placeholder={t("deliverables")} />
 <textarea className={freelanceAreaClass} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} placeholder={t("requirements")} />
 <select className={freelanceInputClass} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
 <option value="">{t("category")}</option>
 {categories.map((category) => <option key={category.id} value={category.id}>{categoryName(category, locale)}</option>)}
 </select>
 <input className={freelanceInputClass} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder={t("price")} />
 <input className={freelanceInputClass} value={form.deliveryDays} onChange={(e) => setForm({ ...form, deliveryDays: e.target.value })} placeholder={t("deliveryDays")} />
 <input className={freelanceInputClass} value={form.revisions} onChange={(e) => setForm({ ...form, revisions: e.target.value })} placeholder={t("revisions")} />
 <input className={freelanceInputClass} value={form.upgradeName} onChange={(e) => setForm({ ...form, upgradeName: e.target.value })} placeholder={t("upgradeName")} />
 <input className={freelanceInputClass} value={form.upgradePrice} onChange={(e) => setForm({ ...form, upgradePrice: e.target.value })} placeholder={t("upgradePrice")} />
 {error ? <p className="text-sm text-red-500">{error}</p> : null}
 <BaseButton loading={saving} onClick={() => void submit()}>{t("saveService")}</BaseButton>
 </div>
 </FreelanceShell>
 );
};

export default CreateServicePage;
