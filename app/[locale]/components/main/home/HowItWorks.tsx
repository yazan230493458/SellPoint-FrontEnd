"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { createBorder } from "@/lib/border";

const steps = ["step1", "step2", "step3"] as const;

const HowItWorks = () => {
 const t = useTranslations("HomePage.home");

 return (
 <section className="w-full space-y-6">
 <div className="space-y-2 text-center sm:text-start">
 <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
 {t("howTitle")}
 </h2>
 <p className="max-w-2xl text-sm leading-7 text-muted-ink">
 {t("howDescription")}
 </p>
 </div>
 <ol className="grid gap-3 sm:gap-4 md:grid-cols-3">
 {steps.map((step, index) => (
 <React.Fragment key={step}>
 {createBorder(
 <li className="group relative flex h-full flex-col bg-canvas p-5 text-start transition-colors duration-150 hover:bg-surface sm:p-6">
 <div className="mb-4 flex items-center justify-between">
 <span className="inline-flex size-10 items-center justify-center border border-line-accent bg-violet-500/15 font-semibold text-accent-fg transition-colors duration-150 group-hover:border-violet-400/40 group-hover:bg-violet-600 group-hover:text-white">
 0{index + 1}
 </span>
 </div>
 <h3 className="text-base font-semibold text-ink">
 {t(`${step}Title`)}
 </h3>
 <p className="mt-2 text-sm leading-7 text-muted-ink">
 {t(`${step}Description`)}
 </p>
 </li>,
 )}
 </React.Fragment>
 ))}
 </ol>
 </section>
 );
};

export default HowItWorks;
