"use client";

import React, { useEffect } from "react";
import AccountBox from "../components/ui/AccountBox";
import SettingsMenu from "../components/ui/SettingsMenu";
import BaseLink from "../components/ui/BaseLink";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { useSessionGate } from "@/lib/use-hydrated";
import ThemeToggle from "../components/ui/ThemeToggle";

type SettingsPageProps = {
 children?: React.ReactNode;
 className?: string;
};

const SettingsPage = ({ children, className }: SettingsPageProps) => {
 const pathname = usePathname();
 const router = useRouter();
 const t = useTranslations("SettingsMenu");
 const isIndex = pathname === "/settings";
 const { pending, user, isAuthenticated } = useSessionGate();

 useEffect(() => {
 if (!isIndex) return;
 const media = window.matchMedia("(min-width: 1024px)");
 const openGeneral = () => {
 if (media.matches) router.replace("/settings/general");
 };
 openGeneral();
 media.addEventListener("change", openGeneral);
 return () => media.removeEventListener("change", openGeneral);
 }, [isIndex, router]);

 if (pending) {
 return (
 <div className="flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
 <div className="h-10 w-40 animate-pulse border border-line-accent bg-surface motion-reduce:animate-none" />
 </div>
 );
 }
 if (!user || !isAuthenticated) {
 redirect("/log-in");
 }

 return (
 <div className="flex min-h-dvh w-full min-w-0 flex-col gap-4 transition-colors duration-200 sm:gap-5 p-5">
 <div className="flex justify-end">
 <ThemeToggle />
 </div>
 <div className="flex min-w-0 flex-1 flex-col gap-4 lg:flex-row lg:gap-5">
 <aside
 className={`${
 isIndex ? "flex" : "hidden"
 } w-full min-w-0 shrink-0 flex-col gap-5 lg:flex lg:w-80 xl:w-96`}
 >
 <AccountBox />
 <SettingsMenu />
 </aside>
 <main
 className={`${className ?? ""} ${
 isIndex ? "hidden" : "flex"
 } min-w-0 w-full flex-col gap-4 border border-line-accent bg-surface/90 p-4 shadow-[0_0_24px_rgba(124,58,237,0.12)] sm:p-5 lg:flex`}
 >
 <BaseLink
 href="/settings"
 className="inline-flex w-fit items-center gap-2 px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-raised/80 lg:hidden dark:text-ink-secondary dark:hover:bg-raised/60"
 >
 <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
 {t("backToMenu")}
 </BaseLink>
 {children}
 </main>
 </div>
 </div>
 );
};

export default SettingsPage;
