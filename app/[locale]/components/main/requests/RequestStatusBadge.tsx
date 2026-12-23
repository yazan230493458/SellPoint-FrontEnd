"use client";

import { useTranslations } from "next-intl";

const tones: Record<string, string> = {
 OPEN: "bg-violet-600/15 text-violet-700 dark:text-violet-300",
 CLOSED: "bg-raised text-subtle",
 FULFILLED: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
 CANCELLED: "bg-raised text-subtle",
 PENDING: "bg-violet-600/15 text-violet-700 dark:text-violet-300",
 ACCEPTED: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
 REJECTED: "bg-raised text-subtle",
 WITHDRAWN: "bg-raised text-subtle",
};

const RequestStatusBadge = ({ status }: { status: string }) => {
 const t = useTranslations("Requests");
 return (
 <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold ${tones[status] ?? "bg-raised text-ink"}`}>
 {t(`status.${status}` as never)}
 </span>
 );
};

export default RequestStatusBadge;
