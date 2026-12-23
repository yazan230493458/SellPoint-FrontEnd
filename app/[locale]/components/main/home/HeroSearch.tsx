"use client";

import { useTranslations } from "next-intl";
import MainSearch from "../../ui/MainSearch";
import { circle } from "@/lib/circle";
import { createBorder } from "@/lib/border";

const HeroSearch = () => {
 const t = useTranslations("HomePage");

 return (
 <section className="relative flex w-full max-w-3xl flex-col items-center gap-6 overflow-visible text-center">
 <div className="pointer-events-none absolute inset-0 overflow-visible">
 {circle(180, 36, 150)}
 {circle(520, 120, 120)}
 </div>

 <div className="relative space-y-3">
 <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
 {t("searchTitle")}
 </h1>
 <p className="mx-auto max-w-xl text-base leading-7 text-muted-ink sm:text-lg">
 {t("searchDes")}
 </p>
 </div>

 {createBorder(
 <div className="relative w-full overflow-visible bg-canvas/95">
 <MainSearch />
 </div>,
 )}
 </section>
 );
};

export default HeroSearch;
