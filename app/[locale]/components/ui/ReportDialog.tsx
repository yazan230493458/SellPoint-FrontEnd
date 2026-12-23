"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Flag } from "lucide-react";
import { apiRequest, ApiError } from "@/lib/api";
import Button from "./Button";

const accountReasons = ["FAKE_ACCOUNT", "SCAM", "IMPERSONATION", "INAPPROPRIATE", "HARASSMENT", "OTHER"] as const;
const advertisementReasons = ["SCAM", "MISLEADING", "INCORRECT_PRICE", "PROHIBITED", "DUPLICATE", "INAPPROPRIATE_IMAGES", "OTHER"] as const;
const commentReasons = ["SPAM", "SCAM", "HARASSMENT", "INAPPROPRIATE", "COUNTERFEIT", "OTHER"] as const;
type ReportReason = (typeof accountReasons)[number] | (typeof advertisementReasons)[number] | (typeof commentReasons)[number];

const reasonsFor = (targetType: "USER" | "AD" | "COMMENT") =>
 targetType === "USER" ? accountReasons : targetType === "AD" ? advertisementReasons : commentReasons;

type ReportDialogProps = {
 targetType: "USER" | "AD" | "COMMENT";
 targetId: number;
 open: boolean;
 onClose: () => void;
};

const ReportDialog = ({ targetType, targetId, open, onClose }: ReportDialogProps) => {
 const t = useTranslations("Report");
 const reasons = reasonsFor(targetType);
 const [reason, setReason] = useState<ReportReason>(reasons[0]);
 const [description, setDescription] = useState("");
 const [pending, setPending] = useState(false);
 const [notice, setNotice] = useState("");
 const [error, setError] = useState("");

 if (!open) return null;

 const submit = () => {
 setPending(true);
 setError("");
 void apiRequest("/api/reports", {
 method: "POST",
 body: {
 targetType,
 targetId,
 reason,
 ...(description.trim() ? { description: description.trim() } : {}),
 },
 })
 .then(() => {
 setNotice(t("success"));
 setDescription("");
 })
 .catch((caught) => {
 const message = caught instanceof ApiError ? caught.message : t("error");
 setError(message === "This report is already open" ? t("duplicate") : message === "You cannot report yourself" || message.startsWith("You cannot report") ? t("own") : t("error"));
 })
 .finally(() => setPending(false));
 };

 return (
 <div className="fixed inset-0 z-50 flex items-end justify-center bg-canvas/50 p-4 sm:items-center">
 <div className="w-full max-w-md border border-line bg-surface p-5 text-ink shadow-xl dark:border-line dark:bg-surface dark:text-ink">
 <div className="mb-4 flex items-center gap-2">
 <Flag className="size-4" />
 <h2 className="text-lg font-semibold">{t("title")}</h2>
 </div>
 {notice ? <p className="text-sm text-success-fg dark:text-emerald-400">{notice}</p> : null}
 {error ? <p className="mb-3 text-sm text-danger-fg">{error}</p> : null}
 {!notice ? (
 <>
 <label className="mb-3 block text-sm">
 <span className="mb-1 block font-medium">{t("reason")}</span>
 <select
 value={reason}
 onChange={(event) => setReason(event.target.value as ReportReason)}
 className="h-11 w-full border border-line bg-surface px-3 dark:border-line dark:bg-canvas"
 >
 {reasons.map((item) => (
 <option key={item} value={item}>{t(item)}</option>
 ))}
 </select>
 </label>
 <label className="mb-4 block text-sm">
 <span className="mb-1 block font-medium">{t("description")}</span>
 <textarea
 value={description}
 maxLength={1000}
 onChange={(event) => setDescription(event.target.value)}
 className="min-h-24 w-full border border-line bg-surface px-3 py-2 dark:border-line dark:bg-canvas"
 />
 </label>
 <div className="flex justify-end gap-2">
 <Button type="button" onClick={onClose} disabled={pending} className="h-10 border border-line px-4 text-sm disabled:opacity-60 dark:border-line">
 {t("cancel")}
 </Button>
 <Button
 type="button"
 disabled={pending}
 onClick={submit}
 className="h-10 bg-surface px-4 text-sm text-ink disabled:opacity-60 dark:bg-surface dark:text-ink"
 >
 {pending ? t("sending") : t("submit")}
 </Button>
 </div>
 </>
 ) : (
 <Button type="button" onClick={onClose} className="mt-4 h-10 bg-surface px-4 text-sm text-ink dark:bg-surface dark:text-ink">
 {t("close")}
 </Button>
 )}
 </div>
 </div>
 );
};

export default ReportDialog;
