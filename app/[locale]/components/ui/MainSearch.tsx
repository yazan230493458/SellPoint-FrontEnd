"use client";

import React from "react";
import {
 Eraser,
 Search,
 Car,
 Smartphone,
 Tablet,
 Building2,
 Tv,
 Sofa,
 Wrench,
 Shirt,
 Briefcase,
 Trophy,
 Dog,
 Gamepad2,
 BookOpen,
 HeartPulse,
} from "lucide-react";
import Button from "./Button";
import NoteInput from "./NoteInput";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

const MainSearch = () => {
 const t = useTranslations("HomePage");
 const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
 const router = useRouter();

 const handleSearch = () => {
 if (!textareaRef.current) return;
 const query = textareaRef.current.value.trim();
 if (!query) return;
 router.push(`/search?q=${encodeURIComponent(query)}`);
 };

 const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
 if (e.key === "Enter" && !e.shiftKey) {
 e.preventDefault();
 handleSearch();
 }
 };

 const handleWriting = (text: string) => {
 if (textareaRef.current) {
 textareaRef.current.value = textareaRef.current.value + text + " ";
 textareaRef.current.focus();
 }
 };

 const handleClear = () => {
 if (!textareaRef.current) return;
 textareaRef.current.value = "";
 textareaRef.current.style.height = "";
 textareaRef.current.style.overflowY = "hidden";
 textareaRef.current.focus();
 };

 const categories = [
 { id: "cars", label: t("searchCategories.cars"), icon: Car },
 { id: "phones", label: t("searchCategories.phones"), icon: Smartphone },
 { id: "tablets", label: t("searchCategories.tablets"), icon: Tablet },
 {
 id: "real-estate",
 label: t("searchCategories.realEstate"),
 icon: Building2,
 },
 { id: "electronics", label: t("searchCategories.electronics"), icon: Tv },
 { id: "furniture", label: t("searchCategories.furniture"), icon: Sofa },
 { id: "services", label: t("searchCategories.services"), icon: Wrench },
 { id: "fashion", label: t("searchCategories.fashion"), icon: Shirt },
 { id: "jobs", label: t("searchCategories.jobs"), icon: Briefcase },
 { id: "sports", label: t("searchCategories.sports"), icon: Trophy },
 { id: "pets", label: t("searchCategories.pets"), icon: Dog },
 { id: "gaming", label: t("searchCategories.gaming"), icon: Gamepad2 },
 { id: "books", label: t("searchCategories.books"), icon: BookOpen },
 { id: "health", label: t("searchCategories.health"), icon: HeartPulse },
 ];

 return (
 <div className="flex w-full flex-col gap-3 p-3 sm:gap-4 sm:p-4">
 <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
 <div className="relative min-w-0 flex-1">
 <Search
 className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-accent-fg"
 aria-hidden
 />
 <NoteInput
 variant="fixed"
 className="h-12 w-full border border-line-accent bg-canvas ps-10 pe-3 text-sm text-ink placeholder:text-subtle focus-visible:border-violet-400/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40 sm:text-base"
 classNameForContainer="h-12 w-full"
 onKeyDown={handleKeyDown}
 placeholder={t("searchPlaceholder")}
 ref={textareaRef}
 />
 </div>
 <div className="flex shrink-0 gap-2">
 <Button
 type="button"
 className="flex h-12 min-w-12 flex-1 items-center justify-center border border-violet-400/30 bg-violet-600 px-4 text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] transition-colors duration-150 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 sm:flex-initial"
 onClick={handleSearch}
 aria-label={t("searchTitle")}
 >
 <Search className="size-5" aria-hidden />
 </Button>
 <Button
 type="button"
 className="flex size-12 items-center justify-center border border-line-accent bg-surface text-ink transition-colors duration-150 hover:border-violet-400/40 hover:bg-violet-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
 onClick={handleClear}
 aria-label={t("clear")}
 >
 <Eraser className="size-5" aria-hidden />
 </Button>
 </div>
 </div>
 <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
 {categories.map((category) => {
 const Icon = category.icon;
 return (
 <Button
 type="button"
 className="flex min-h-11 w-full items-center justify-center gap-1.5 border border-line-accent bg-surface/80 px-2 py-2 text-xs font-semibold text-ink transition-colors duration-150 hover:border-violet-400/40 hover:bg-violet-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
 key={category.id}
 onClick={() => handleWriting(category.label)}
 >
 <Icon className="size-3.5 shrink-0 text-accent-fg" aria-hidden />
 <span className="min-w-0 text-center leading-4">{category.label}</span>
 </Button>
 );
 })}
 </div>
 </div>
 );
};

MainSearch.displayName = "MainSearch";

export default MainSearch;
