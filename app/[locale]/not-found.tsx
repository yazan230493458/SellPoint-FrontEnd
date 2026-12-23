"use client";

import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { MoveLeft, Home, Compass } from "lucide-react";
import { useTranslations } from "next-intl";
import Button from "./components/ui/Button";
import ThemeToggle from "./components/ui/ThemeToggle";
import { circle } from "@/lib/circle";

const NotFound = () => {
 const t = useTranslations("NotFound");

 return (
 <div className="relative flex items-center justify-center min-h-dvh w-full overflow-hidden bg-canvas text-ink selection:bg-violet-500 selection:text-white">
 <div className="absolute top-4 end-4 z-20">
 <ThemeToggle />
 </div>
 {circle(640, 280, 200)}

 <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293715_1px,transparent_1px),linear-gradient(to_bottom,#1f293715_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

 <div className="relative z-10 flex flex-col items-center max-w-2xl px-6 text-center">
 <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-surface/80 border border-line text-xs font-medium text-accent-fg backdrop-blur-md mb-8 shadow-inner">
 <Compass className="w-3.5 h-3.5 animate-spin-slow" />
 <span>{t("badge")}</span>
 </div>

 <div className="relative select-none">
 <h1 className="text-[140px] sm:text-[180px] font-black tracking-tighter leading-none bg-clip-text text-transparent bg-gradient-to-b from-ink via-muted-ink to-subtle drop-shadow-sm">
 404
 </h1>
 <div className="absolute -inset-1 blur-2xl bg-gradient-to-r from-violet-500/20 to-purple-500/20 -z-10 opacity-50" />
 </div>

 <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink mt-2">
 {t("title")}
 </h2>

 <p className="text-base text-muted-ink max-w-md mt-4 font-normal leading-relaxed">
 {t("description")}
 </p>

 <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mt-10">
 <BaseLink
 href="/"
 className="group relative flex h-12 w-full items-center justify-center gap-2.5 bg-violet-600 px-8 text-sm font-medium text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] transition-colors duration-150 hover:bg-violet-500 sm:w-auto"
 >
 <Home className="w-4 h-4" />
 <span>{t("returnHome")}</span>
 </BaseLink>

 <Button
 onClick={() => window.history.back()}
 type="button"
 className="group flex items-center justify-center gap-2.5 h-12 px-8 w-full sm:w-auto font-medium text-sm text-ink-secondary bg-surface/80 border border-line-accent hover:bg-raised/80 hover:text-ink transition-colors duration-150"
 >
 <MoveLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1" />
 <span>{t("goBack")}</span>
 </Button>
 </div>
 </div>
 </div>
 );
};

export default NotFound;
