"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Languages } from "lucide-react";
import LanguageSelect from "./LanguageSelect";
import { confirmSavedLocale, replaceLocale } from "../locale-history";
import { isAppLocale, type AppLocale, getLocaleConfig } from "@/i18n/locales";
import { useUserStore } from "@/store/user.store";
import { apiRequest } from "@/lib/api";
import BaseButton from "./BaseButton";
import { cn } from "cn";

type LanguageSwitcherProps = {
 className?: string;
 compact?: boolean;
 menuPlacement?: "down" | "up";
 menuAlign?: "start" | "end" | "responsive";
};

const LanguageSwitcher = ({
 className,
 compact = false,
 menuPlacement = "down",
 menuAlign = "end",
}: LanguageSwitcherProps) => {
 const locale = useLocale();
 const router = useRouter();
 const pathname = usePathname();
 const updateGeneralSettings = useUserStore(
 (state) => state.updateGeneralSettings,
 );
 const [open, setOpen] = useState(false);
 const rootRef = useRef<HTMLDivElement | null>(null);
 const config = getLocaleConfig(locale);

 useEffect(() => {
 if (!open) return;
 const onPointerDown = (event: MouseEvent) => {
 if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
 };
 const onKeyDown = (event: KeyboardEvent) => {
 if (event.key === "Escape") setOpen(false);
 };
 document.addEventListener("mousedown", onPointerDown);
 document.addEventListener("keydown", onKeyDown);
 return () => {
 document.removeEventListener("mousedown", onPointerDown);
 document.removeEventListener("keydown", onKeyDown);
 };
 }, [open]);

 const handleChange = (nextLocale: AppLocale) => {
 if (!isAppLocale(nextLocale)) return;
 updateGeneralSettings({ language: nextLocale });
 confirmSavedLocale(nextLocale);
 void apiRequest("/api/me/preferences", {
 method: "PUT",
 body: { language: nextLocale },
 }).catch(() => undefined);
 setOpen(false);
 if (nextLocale !== locale) {
 replaceLocale(router, pathname, nextLocale);
 }
 };

 return (
 <div className={cn("relative", className)} ref={rootRef}>
 <BaseButton
 type="button"
 variant="ghost"
 size="sm"
 className={cn(
 "h-10 gap-2 px-2.5 text-ink-secondary shadow-none hover:bg-raised/80 focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-ink-secondary dark:hover:bg-raised/70",
 compact && "max-xl:size-10 max-xl:px-0",
 )}
 aria-expanded={open}
 aria-haspopup="listbox"
 aria-label={config.nativeName}
 onClick={() => setOpen((current) => !current)}
 >
 <Languages className="size-4 shrink-0" aria-hidden />
 <span
 className={cn(
 "max-w-[7rem] truncate text-xs sm:text-sm",
 compact && "hidden xl:inline",
 )}
 >
 {config.nativeName}
 </span>
 </BaseButton>
 {open ? (
 <div
 className={cn(
 "absolute z-50 w-[min(22rem,calc(100vw-1.5rem))]",
 menuAlign === "responsive"
 ? "start-0 md:end-0 md:start-auto"
 : menuAlign === "start"
 ? "start-0"
 : "end-0",
 menuPlacement === "up"
 ? "bottom-[calc(100%+0.5rem)]"
 : "top-[calc(100%+0.5rem)]",
 )}
 >
 <LanguageSelect
 embedded
 value={locale}
 onChange={handleChange}
 className="border-line bg-surface text-ink shadow-md dark:border-line dark:bg-raised dark:text-ink"
 />
 </div>
 ) : null}
 </div>
 );
};

export default LanguageSwitcher;
