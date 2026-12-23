"use client";

import { useTranslations } from "next-intl";

const StepIndicator = () => {
 const t = useTranslations("StepIndicator");

 return (
 <div className="mx-auto w-full max-w-md px-6">
 <div className="relative flex justify-between">
 <div className="absolute inset-x-0 top-5 h-px bg-violet-400/20" />
 <div className="relative flex flex-col items-center gap-2 bg-transparent text-center">
 <span className="z-10 flex h-10 w-10 items-center justify-center border border-violet-400/40 bg-violet-600 text-white">1</span>
 <span className="text-sm text-ink">{t("adDetails")}</span>
 </div>
 <div className="relative flex flex-col items-center gap-2 bg-transparent text-center">
 <span className="z-10 flex h-10 w-10 items-center justify-center border border-line-accent bg-surface text-ink">2</span>
 <span className="text-sm text-ink">{t("reviewAd")}</span>
 </div>
 </div>
 </div>
 );
};

export default StepIndicator;
