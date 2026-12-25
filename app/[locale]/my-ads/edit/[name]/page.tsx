"use client";

import React, { useEffect, useState, use } from "react";
import Image from "next/image";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAdStore, AdFormData } from "@/store/ad.store";
import { useAlertStore } from "@/store/alert.store";
import Header from "@/app/[locale]/components/main/Header";
import Alert from "@/app/[locale]/components/ui/Alert";
import CsrfField from "@/app/[locale]/components/ui/CsrfField";
import { LTR_VALUE_INPUT_CLASS } from "@/lib/input-direction";
import {
 Edit,
 ArrowLeft,
 Save,
 Image as ImageIcon,
 User,
 Phone,
 Globe,
 MapPin,
 FileText,
 Tag,
 DollarSign,
 PhoneCall,
 CheckCircle2,
 Trash2,
} from "lucide-react";
import Button from "../../../components/ui/Button";
import { apiRequest, ApiError } from "@/lib/api";
import { toAdSteps, type ApiAd } from "@/lib/ads";

interface PageProps {
 params: Promise<{ name: string }>;
}

export default function EditAdPage({ params }: PageProps) {
 const resolvedParams = use(params);
 const targetIdentifier = decodeURIComponent(resolvedParams.name);
 const router = useRouter();
 const t = useTranslations("EditAd");

 const setAds = useAdStore((state) => state.setAds);
 const { setTitle, setDescription, onOpen } = useAlertStore();
 const [formState, setFormState] = useState<AdFormData | null>(null);
 const [targetId, setTargetId] = useState<number | null>(null);
 const [originalImages, setOriginalImages] = useState<string[]>([]);
 const [loading, setLoading] = useState(true);
 const [saving, setSaving] = useState(false);
 const [notFound, setNotFound] = useState(false);

 useEffect(() => {
 let cancelled = false;
 const applyAd = (ad: ApiAd) => {
 const mapped = toAdSteps(ad);
 setTargetId(mapped.id);
 setOriginalImages(ad.images);
 setFormState({
 username: mapped.username || "",
 step1: { ...mapped.step1 },
 step2: { ...mapped.step2 },
 step3: {
 ...mapped.step3,
 preferredContactMethod:
 mapped.step3.preferredContactMethod === "WHATSAPP"
 ? "whatsapp"
 : mapped.step3.preferredContactMethod === "BOTH"
 ? "both"
 : mapped.step3.preferredContactMethod === "EMAIL"
 ? "chat"
 : "phone",
 },
 });
 setNotFound(false);
 };
 void (async () => {
 setLoading(true);
 try {
 if (/^\d+$/.test(targetIdentifier)) {
 const result = await apiRequest<{ ad: ApiAd }>(`/api/ads/${targetIdentifier}`);
 if (!cancelled) applyAd(result.ad);
 return;
 }
 const owned = await apiRequest<{ ads: ApiAd[] }>("/api/get-ads");
 const match = owned.ads.find(
 (ad) => ad.adName === targetIdentifier || String(ad.id) === targetIdentifier,
 );
 if (!match) {
 if (!cancelled) setNotFound(true);
 return;
 }
 if (!cancelled) applyAd(match);
 } catch {
 if (!cancelled) setNotFound(true);
 } finally {
 if (!cancelled) setLoading(false);
 }
 })();
 return () => {
 cancelled = true;
 };
 }, [targetIdentifier]);

 const showAlert = (titleText: string, descriptionText: string) => {
 if (setTitle) setTitle(titleText);
 if (setDescription) setDescription(descriptionText);
 if (onOpen) onOpen();
 };

 const handleStep1Change = (
 e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
 ) => {
 const { name, value } = e.target;
 setFormState((prev) => {
 if (!prev) return prev;
 return {
 ...prev,
 step1: {
 ...prev.step1,
 [name]: value,
 },
 };
 });
 };

 const handleStep2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
 const { name, value, type, checked } = e.target;
 setFormState((prev) => {
 if (!prev) return prev;
 return {
 ...prev,
 step2: {
 ...prev.step2,
 [name]: type === "checkbox" ? checked : value,
 },
 };
 });
 };

 const handleStep3Change = (
 e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
 ) => {
 const { name, value, type } = e.target;
 const checked = (e.target as HTMLInputElement).checked;
 setFormState((prev) => {
 if (!prev) return prev;
 return {
 ...prev,
 step3: {
 ...prev.step3,
 [name]: type === "checkbox" ? checked : value,
 },
 };
 });
 };

 const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
 const files = e.target.files;
 if (!files || files.length === 0) return;

 const newImageUrls = Array.from(files).map((file) =>
 URL.createObjectURL(file),
 );

 setFormState((prev) => {
 if (!prev) return prev;
 return {
 ...prev,
 step2: {
 ...prev.step2,
 images: [...prev.step2.images, ...newImageUrls],
 },
 };
 });
 };

 const handleImageRemove = (indexToRemove: number) => {
 setFormState((prev) => {
 if (!prev) return prev;
 const updatedImages = prev.step2.images.filter(
 (_, index) => index !== indexToRemove,
 );
 let updatedMainIndex = prev.step2.mainImageIndex;

 if (indexToRemove === prev.step2.mainImageIndex) {
 updatedMainIndex = 0;
 } else if (indexToRemove < prev.step2.mainImageIndex) {
 updatedMainIndex = prev.step2.mainImageIndex - 1;
 }

 return {
 ...prev,
 step2: {
 ...prev.step2,
 images: updatedImages,
 mainImageIndex: updatedImages.length === 0 ? 0 : updatedMainIndex,
 },
 };
 });
 };

 const handleSetMainImage = (index: number) => {
 setFormState((prev) => {
 if (!prev) return prev;
 return {
 ...prev,
 step2: {
 ...prev.step2,
 mainImageIndex: index,
 },
 };
 });
 };

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 if (!formState || targetId === null || saving) return;
 if (!formState.step3.acceptTerms) {
 showAlert(t("updatedTitle"), t("saveFailed"));
 return;
 }

 const preferredContactMethod =
 formState.step3.preferredContactMethod === "whatsapp"
 ? "WHATSAPP"
 : formState.step3.preferredContactMethod === "both"
 ? "BOTH"
 : formState.step3.preferredContactMethod === "chat"
 ? "EMAIL"
 : "MOBILECALL";

 setSaving(true);
 void (async () => {
 try {
 await apiRequest("/api/edit-ad", {
 method: "POST",
 body: {
 adID: targetId,
 adName: formState.step1.adName.trim(),
 mobileNumber: formState.step1.mobileNumber.trim(),
 selectedCountry: formState.step1.selectedCountry,
 selectedCity: formState.step1.selectedCity,
 description: formState.step1.description.trim(),
 category: formState.step2.category,
 price: Number(formState.step2.price),
 showPrice: formState.step2.showPrice,
 mainImageIndex: formState.step2.mainImageIndex,
 preferredContactMethod,
 acceptTerms: true,
 },
 });

 const keptImages = formState.step2.images.filter((image) => !image.startsWith("blob:"));
 for (const image of originalImages) {
 const stillPresent = keptImages.some((item) => item === image || item.endsWith(image));
 if (!stillPresent) {
 await apiRequest(`/api/delete-ad-image/${targetId}`, {
 method: "DELETE",
 body: { imageUrl: image },
 });
 }
 }

 const newFiles = await Promise.all(
 formState.step2.images
 .filter((image) => image.startsWith("blob:"))
 .map(async (image, index) => {
 const response = await fetch(image);
 const blob = await response.blob();
 const type = blob.type === "image/png" || blob.type === "image/webp" ? blob.type : "image/jpeg";
 const extension = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
 return new File([blob], `image-${index}.${extension}`, { type });
 }),
 );
 if (newFiles.length > 0) {
 const form = new FormData();
 newFiles.forEach((file) => form.append("images", file));
 await apiRequest(`/api/upload-ad-images/${targetId}`, { method: "POST", formData: form });
 }

 const refreshed = await apiRequest<{ ads: ApiAd[] }>("/api/get-ads");
 setAds(refreshed.ads.map(toAdSteps));
 showAlert(t("updatedTitle"), t("updatedDescription"));
 router.push("/my-ads");
 } catch (error: unknown) {
 const message = error instanceof ApiError ? error.message : t("saveFailed");
 showAlert(t("updatedTitle"), message);
 } finally {
 setSaving(false);
 }
 })();
 };

 if (loading) {
 return (
 <>
 <Header />
 <main className="min-h-dvh flex items-center justify-center p-5 pt-28 bg-canvas text-ink">
 <p className="text-sm font-medium text-subtle">{t("loading")}</p>
 </main>
 </>
 );
 }

 if (notFound) {
 return (
 <>
 <Header />
 <main className="min-h-dvh flex items-center justify-center p-5 pt-28 bg-canvas text-ink">
 <div className="flex flex-col items-center p-10 bg-surface border border-line-accent text-center space-y-4 max-w-md w-full">
 <h2 className="text-2xl font-bold">{t("notFoundTitle")}</h2>
 <p className="text-sm text-subtle dark:text-muted-ink">
 {t("notFoundDescription")}
 </p>
 <Button
 onClick={() => router.push("/my-ads")}
 className="bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] hover:bg-violet-500"
 >
 {t("backToMyAds")}
 </Button>
 </div>
 </main>
 </>
 );
 }

 if (!formState) {
 return (
 <>
 <Header />
 <main className="min-h-dvh flex items-center justify-center p-5 pt-28 bg-canvas text-ink">
 <p className="text-sm font-medium text-subtle">
 {t("loading")}
 </p>
 </main>
 </>
 );
 }

 return (
 <>
 <Alert />
 <Header />
 <main className="sp-page-gutter min-h-dvh mt-30 flex flex-col items-center py-6 pb-16 space-y-6 bg-canvas text-ink transition-colors duration-200">
 <section className="w-full max-w-4xl flex flex-col space-y-6">
 <div className="flex items-center justify-between pb-4 border-b border-line dark:border-line">
 <div className="flex items-center gap-3">
 <Button
 type="button"
 onClick={() => router.back()}
 aria-label={t("goBack")}
 className="p-2 bg-surface hover:bg-raised dark:bg-raised dark:hover:bg-raised transition-colors"
 >
 <ArrowLeft className="w-5 h-5" />
 </Button>
 <div>
 <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
 <Edit className="w-6 h-6" />
 <span>{t("title")}</span>
 </h1>
 <p className="text-xs text-subtle dark:text-muted-ink">
 {t("updatingFor", {
 name: formState.step1.adName || t("untitled"),
 })}
 </p>
 </div>
 </div>
 </div>

 <form method="post" action="" onSubmit={handleSubmit} className="space-y-6">
 <CsrfField />
 <div className="p-6 bg-surface border border-line space-y-4">
 <h2 className="text-lg font-bold flex items-center gap-2 pb-2 border-b border-line">
 <User className="w-5 h-5 text-subtle" />
 <span>{t("step1")}</span>
 </h2>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div className="flex flex-col space-y-1.5">
 <label className="text-xs font-semibold text-muted-ink dark:text-muted-ink flex items-center gap-1.5">
 <User className="w-3.5 h-3.5" /> {t("username")}
 </label>
 <input
 type="text"
 value={formState.username}
 onChange={(e) =>
 setFormState((prev) =>
 prev ? { ...prev, username: e.target.value } : prev,
 )
 }
 required
 className="h-10 px-3 border border-line-accent bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
 />
 </div>

 <div className="flex flex-col space-y-1.5">
 <label className="text-xs font-semibold text-muted-ink dark:text-muted-ink flex items-center gap-1.5">
 <Tag className="w-3.5 h-3.5" /> {t("adTitle")}
 </label>
 <input
 type="text"
 name="adName"
 value={formState.step1.adName}
 onChange={handleStep1Change}
 required
 className="h-10 px-3 border border-line-accent bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
 />
 </div>

 <div className="flex flex-col space-y-1.5">
 <label className="text-xs font-semibold text-muted-ink dark:text-muted-ink flex items-center gap-1.5">
 <Phone className="w-3.5 h-3.5" /> {t("mobileNumber")}
 </label>
 <input
 type="text"
 dir="ltr"
 inputMode="tel"
 name="mobileNumber"
 value={formState.step1.mobileNumber}
 onChange={handleStep1Change}
 required
 className={`h-10 px-3 border border-line-accent bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 ${LTR_VALUE_INPUT_CLASS}`}
 />
 </div>

 <div className="flex flex-col space-y-1.5">
 <label className="text-xs font-semibold text-muted-ink dark:text-muted-ink flex items-center gap-1.5">
 <Globe className="w-3.5 h-3.5" /> {t("country")}
 </label>
 <input
 type="text"
 name="selectedCountry"
 value={formState.step1.selectedCountry || ""}
 onChange={handleStep1Change}
 className="h-10 px-3 border border-line-accent bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
 />
 </div>

 <div className="flex flex-col space-y-1.5 sm:col-span-2">
 <label className="text-xs font-semibold text-muted-ink dark:text-muted-ink flex items-center gap-1.5">
 <MapPin className="w-3.5 h-3.5" /> {t("city")}
 </label>
 <input
 type="text"
 name="selectedCity"
 value={formState.step1.selectedCity || ""}
 onChange={handleStep1Change}
 className="h-10 px-3 border border-line-accent bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
 />
 </div>

 <div className="flex flex-col space-y-1.5 sm:col-span-2">
 <label className="text-xs font-semibold text-muted-ink dark:text-muted-ink flex items-center gap-1.5">
 <FileText className="w-3.5 h-3.5" /> {t("description")}
 </label>
 <textarea
 name="description"
 rows={4}
 value={formState.step1.description}
 onChange={handleStep1Change}
 required
 className="p-3 border border-line-accent bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none"
 />
 </div>
 </div>
 </div>

 <div className="p-6 bg-surface border border-line space-y-4">
 <h2 className="text-lg font-bold flex items-center gap-2 pb-2 border-b border-line">
 <DollarSign className="w-5 h-5 text-subtle" />
 <span>{t("step2")}</span>
 </h2>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div className="flex flex-col space-y-1.5">
 <label className="text-xs font-semibold text-muted-ink dark:text-muted-ink flex items-center gap-1.5">
 <Tag className="w-3.5 h-3.5" /> {t("category")}
 </label>
 <input
 type="text"
 name="category"
 value={formState.step2.category || ""}
 onChange={handleStep2Change}
 className="h-10 px-3 border border-line-accent bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
 />
 </div>

 <div className="flex flex-col space-y-1.5">
 <label className="text-xs font-semibold text-muted-ink dark:text-muted-ink flex items-center gap-1.5">
 <DollarSign className="w-3.5 h-3.5" /> {t("price")}
 </label>
 <input
 type="text"
 dir="ltr"
 inputMode="decimal"
 name="price"
 value={formState.step2.price}
 onChange={handleStep2Change}
 required
 className={`h-10 px-3 border border-line-accent bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 ${LTR_VALUE_INPUT_CLASS}`}
 />
 </div>

 <div className="flex items-center space-x-2 sm:col-span-2 pt-2">
 <input
 type="checkbox"
 id="showPrice"
 name="showPrice"
 checked={formState.step2.showPrice}
 onChange={handleStep2Change}
 className="w-4 h-4 border-line-accent text-ink focus:ring-violet-400"
 />
 <label htmlFor="showPrice" className="text-sm font-medium">
 {t("displayPrice")}
 </label>
 </div>

 <div className="flex flex-col space-y-3 sm:col-span-2 pt-2">
 <label className="text-xs font-semibold text-muted-ink dark:text-muted-ink flex items-center gap-1.5">
 <ImageIcon className="w-3.5 h-3.5" /> {t("mediaGallery")}
 </label>

 <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
 {formState.step2.images.map((imgUrl, idx) => (
 <div
 key={`img-${idx}`}
 className={`relative aspect-video overflow-hidden border-2 ${
 idx === formState.step2.mainImageIndex
 ? "border-line dark:border-line"
 : "border-line-accent"
 }`}
 >
 <Image
 src={imgUrl}
 alt={t("imageAlt", { index: idx + 1 })}
 fill
 className="object-cover"
 />
 <div className="absolute top-1 end-1 z-10 flex gap-1">
 <Button
 type="button"
 onClick={() => handleImageRemove(idx)}
 aria-label={t("removeImage")}
 className="p-1 bg-red-600/80 hover:bg-red-600 text-white transition-colors"
 >
 <Trash2 className="w-3 h-3" />
 </Button>
 </div>
 {idx !== formState.step2.mainImageIndex && (
 <Button
 type="button"
 onClick={() => handleSetMainImage(idx)}
 className="absolute bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-surface/80 text-ink text-[10px] font-semibold"
 >
 {t("setMain")}
 </Button>
 )}
 {idx === formState.step2.mainImageIndex && (
 <span className="absolute bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-surface text-ink text-[10px] font-bold">
 {t("main")}
 </span>
 )}
 </div>
 ))}

 <label className="flex flex-col items-center justify-center aspect-video border-2 border-dashed border-line-accent hover:border-subtle cursor-pointer transition-colors bg-surface/50 dark:bg-raised/50">
 <ImageIcon className="w-5 h-5 text-muted-ink" />
 <span className="text-[11px] font-medium text-subtle mt-1">
 {t("upload")}
 </span>
 <input
 type="file"
 accept="image/*"
 multiple
 onChange={handleImageAdd}
 className="hidden"
 />
 </label>
 </div>
 </div>
 </div>
 </div>

 <div className="p-6 bg-surface border border-line space-y-4">
 <h2 className="text-lg font-bold flex items-center gap-2 pb-2 border-b border-line">
 <PhoneCall className="w-5 h-5 text-subtle" />
 <span>{t("step3")}</span>
 </h2>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div className="flex flex-col space-y-1.5 sm:col-span-2">
 <label className="text-xs font-semibold text-muted-ink dark:text-muted-ink">
 {t("preferredContactMethod")}
 </label>
 <select
 name="preferredContactMethod"
 value={formState.step3.preferredContactMethod}
 onChange={handleStep3Change}
 className="h-10 px-3 border border-line-accent bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
 >
 <option value="phone">{t("mobileCall")}</option>
 <option value="whatsapp">{t("whatsApp")}</option>
 <option value="both">{t("both")}</option>
 <option value="chat">{t("inAppChat")}</option>
 </select>
 </div>

 <div className="flex items-center space-x-2 sm:col-span-2 pt-2">
 <input
 type="checkbox"
 id="acceptTerms"
 name="acceptTerms"
 checked={formState.step3.acceptTerms}
 onChange={handleStep3Change}
 required
 className="w-4 h-4 border-line-accent text-ink focus:ring-violet-400"
 />
 <label
 htmlFor="acceptTerms"
 className="text-sm font-medium flex items-center gap-1.5"
 >
 <CheckCircle2 className="w-4 h-4 text-subtle" />
 {t("acceptTerms")}
 </label>
 </div>
 </div>
 </div>

 <div className="flex items-center justify-end gap-3 pt-4">
 <Button
 type="button"
 onClick={() => router.back()}
 className="px-5 py-2.5 border border-line-accent hover:bg-violet-500/10 font-semibold text-sm transition-colors"
 >
 {t("cancel")}
 </Button>
 <Button
 type="submit"
 disabled={saving}
 className="inline-flex items-center gap-2 px-6 py-2.5 bg-violet-600 text-white hover:bg-violet-500 shadow-[0_0_18px_rgba(124,58,237,0.28)] font-semibold text-sm transition-all shadow-lg"
 >
 <Save className="w-4 h-4" />
 <span>{t("saveChanges")}</span>
 </Button>
 </div>
 </form>
 </section>
 </main>
 </>
 );
}
