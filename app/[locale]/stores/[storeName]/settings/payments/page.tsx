"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Button from "../../../../components/ui/Button";
import {
 StoreDashHeader,
 StoreLoading,
 StoreNotice,
 storeButtonClass,
 storeFieldClass,
} from "../../../../components/main/store-dashboard/StoreDashUi";
import { apiRequest, ApiError } from "@/lib/api";
import { apiStoreToActive, type ApiStore } from "@/lib/stores";
import { useStoreStore } from "@/store/store.store";

const StorePaymentSettingsPage = () => {
 const t = useTranslations("StoreDashboard");
 const currentStore = useStoreStore((state) => state.currentStore);
 const setCurrentStore = useStoreStore((state) => state.setCurrentStore);
 const [methods, setMethods] = useState("");
 const [contact, setContact] = useState("");
 const [error, setError] = useState("");
 const [saved, setSaved] = useState(false);

 useEffect(() => {
 if (!currentStore) return;
 setMethods((currentStore.step3?.paymentMethods ?? []).join(", "));
 setContact(currentStore.step3?.preferredContactMethod ?? "");
 }, [currentStore]);

 if (!currentStore) return <StoreLoading label={t("loading")} />;

 return (
 <>
 <StoreDashHeader title={t("paymentsTitle")} description={t("paymentsDescription")} />
 <StoreNotice title={t("paymentProcessingTitle")} description={t("paymentProcessingUnavailable")} />
 {error ? <StoreNotice title={t("saveError")} description={error} /> : null}
 {saved ? <StoreNotice title={t("savedTitle")} description={t("savedDescription")} /> : null}
 <form
 className="grid gap-4 border border-line-accent bg-canvas p-5"
 onSubmit={(event) => {
 event.preventDefault();
 setError("");
 setSaved(false);
 void apiRequest<{ store: ApiStore }>(`/api/stores/${currentStore.id}`, {
 method: "PATCH",
 body: {
 paymentMethods: methods.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 10),
 preferredContactMethod: contact.trim(),
 },
 })
 .then((result) => {
 setCurrentStore(apiStoreToActive(result.store));
 setSaved(true);
 })
 .catch((reason: unknown) => {
 setError(reason instanceof ApiError ? reason.message : t("saveError"));
 });
 }}
 >
 <label className="flex flex-col gap-1.5 text-sm">
 {t("paymentMethods")}
 <input className={storeFieldClass} value={methods} onChange={(e) => setMethods(e.target.value)} />
 </label>
 <label className="flex flex-col gap-1.5 text-sm">
 {t("preferredContact")}
 <input className={storeFieldClass} value={contact} onChange={(e) => setContact(e.target.value)} />
 </label>
 <Button type="submit" className={storeButtonClass}>{t("save")}</Button>
 </form>
 </>
 );
};

export default StorePaymentSettingsPage;
