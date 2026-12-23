"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Search, X, Loader2, History, ArrowUpLeft } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import Button from "./Button";
import { createBorder } from "@/lib/border";

interface SubStudyProps {
 onSearch?: (query: string) => void;
 placeholder?: string;
 recentSearchesKey?: string;
 maxRecentSearches?: number;
 classNameForBox?: string;
 className?: string;
 compact?: boolean;
}

const SubStudy: React.FC<SubStudyProps> = ({
 onSearch,
 placeholder,
 recentSearchesKey = "substudy_recent_searches",
 maxRecentSearches = 5,
 classNameForBox,
 className,
 compact = false,
}) => {
 const t = useTranslations("SubStudy");
 const resolvedPlaceholder = placeholder || t("searchPlaceholder");
 const [query, setQuery] = useState("");
 const [isLoading, setIsLoading] = useState(false);
 const [isFocused, setIsFocused] = useState(false);
 const [recentSearches, setRecentSearches] = useState<string[]>([]);
 const [selectedIndex, setSelectedIndex] = useState<number>(-1);
 const router = useRouter();

 const inputRef = useRef<HTMLInputElement>(null);
 const containerRef = useRef<HTMLDivElement>(null);

 useEffect(() => {
 let active = true;
 const loadRecentSearches = async () => {
 await Promise.resolve();
 if (!active) return;
 try {
 const saved = localStorage.getItem(recentSearchesKey);
 if (!active || !saved) return;
 setRecentSearches(JSON.parse(saved) as string[]);
 } catch {
 if (active) setRecentSearches([]);
 }
 };
 void loadRecentSearches();
 return () => {
 active = false;
 };
 }, [recentSearchesKey]);

 const saveSearchTerm = useCallback(
 (term: string) => {
 const cleanTerm = term.trim();
 if (!cleanTerm) return;

 setRecentSearches((prev) => {
 const filtered = prev.filter(
 (item) => item.toLowerCase() !== cleanTerm.toLowerCase(),
 );
 const updated = [cleanTerm, ...filtered].slice(0, maxRecentSearches);
 try {
 localStorage.setItem(recentSearchesKey, JSON.stringify(updated));
 } catch (error) {
 console.log(error);
 }
 return updated;
 });
 },
 [recentSearchesKey, maxRecentSearches],
 );

 const removeRecentSearch = (e: React.MouseEvent, termToRemove: string) => {
 e.stopPropagation();
 setRecentSearches((prev) => {
 const updated = prev.filter((item) => item !== termToRemove);
 try {
 localStorage.setItem(recentSearchesKey, JSON.stringify(updated));
 } catch (error) {
 console.log(error);
 }
 return updated;
 });
 };

 const handleExecuteSearch = useCallback(
 (searchTerm: string) => {
 const cleanTerm = searchTerm.trim();
 if (!cleanTerm) return;

 setIsLoading(true);
 saveSearchTerm(cleanTerm);
 setIsFocused(false);
 setSelectedIndex(-1);

 router.push(`/search?q=${encodeURIComponent(cleanTerm)}`);

 if (onSearch) {
 onSearch(cleanTerm);
 }

 const timer = setTimeout(() => {
 setIsLoading(false);
 }, 400);

 return () => clearTimeout(timer);
 },
 [onSearch, saveSearchTerm, router],
 );

 const handleClear = () => {
 setQuery("");
 setSelectedIndex(-1);
 inputRef.current?.focus();
 };

 const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
 if (e.key === "Enter") {
 e.preventDefault();
 if (selectedIndex >= 0 && selectedIndex < recentSearches.length) {
 const selectedTerm = recentSearches[selectedIndex];
 setQuery(selectedTerm);
 handleExecuteSearch(selectedTerm);
 } else {
 handleExecuteSearch(query);
 }
 return;
 }

 if (!isFocused || recentSearches.length === 0) return;

 if (e.key === "ArrowDown") {
 e.preventDefault();
 setSelectedIndex((prev) =>
 prev < recentSearches.length - 1 ? prev + 1 : 0,
 );
 } else if (e.key === "ArrowUp") {
 e.preventDefault();
 setSelectedIndex((prev) =>
 prev > 0 ? prev - 1 : recentSearches.length - 1,
 );
 } else if (e.key === "Escape") {
 setIsFocused(false);
 setSelectedIndex(-1);
 }
 };

 useEffect(() => {
 const handleClickOutside = (event: MouseEvent) => {
 if (
 containerRef.current &&
 !containerRef.current.contains(event.target as Node)
 ) {
 setIsFocused(false);
 setSelectedIndex(-1);
 }
 };

 document.addEventListener("mousedown", handleClickOutside);
 return () => {
 document.removeEventListener("mousedown", handleClickOutside);
 };
 }, []);

 const showDropdown =
 isFocused && query.trim() === "" && recentSearches.length > 0;

 return (
 <div className={`${classNameForBox} relative w-full`} ref={containerRef}>
 <div
 className={`flex w-full items-center border bg-canvas transition-colors duration-150 ${
 compact ? "h-10 px-2" : "h-12 px-3"
 } ${
 isFocused
 ? "border-violet-400/60 ring-1 ring-violet-500/40"
 : "border-line-accent hover:border-violet-400/35"
 }`}
 >
 <Search
 className={`${compact ? "size-4" : "size-5"} shrink-0 text-accent-fg`}
 aria-hidden
 />

 <input
 className={`${className ?? ""} ${compact ? "px-2" : "px-3"} h-full w-full min-w-0 border-none bg-transparent text-sm text-ink placeholder:text-subtle outline-none focus:ring-0`}
 onBlur={() => setSelectedIndex(-1)}
 onChange={(e) => {
 setQuery(e.target.value);
 setSelectedIndex(-1);
 }}
 onFocus={() => setIsFocused(true)}
 onKeyDown={handleKeyDown}
 placeholder={resolvedPlaceholder}
 aria-label={resolvedPlaceholder}
 ref={inputRef}
 type="text"
 value={query}
 />

 <div className="flex shrink-0 items-center gap-1">
 {isLoading && (
 <Loader2
 className={`size-4 animate-spin motion-reduce:animate-none ${
 compact ? "text-muted-ink" : "text-accent-fg"
 }`}
 />
 )}

 {query && !isLoading && (
 <Button
 aria-label={t("clearSearch")}
 className="p-1 text-muted-ink transition-colors hover:bg-violet-500/10 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
 onClick={handleClear}
 type="button"
 >
 <X className="size-4" />
 </Button>
 )}

 {compact ? (
 <Button
 type="button"
 aria-label={t("search")}
 onClick={() => handleExecuteSearch(query)}
 className="ms-0.5 inline-flex size-8 items-center justify-center bg-violet-600 text-white transition-colors duration-150 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
 >
 <Search className="size-4" aria-hidden />
 </Button>
 ) : (
 <Button
 type="button"
 onClick={() => handleExecuteSearch(query)}
 className="ms-1 bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
 >
 {t("search")}
 </Button>
 )}
 </div>
 </div>

 {showDropdown
 ? createBorder(
 <div className="absolute inset-x-0 top-full z-[60] mt-2 overflow-visible bg-canvas py-2 shadow-[0_16px_32px_rgba(0,0,0,0.4)]">
 <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-ink">
 {t("recentSearches")}
 </div>
 {recentSearches.map((term, index) => {
 const isSelected = index === selectedIndex;
 return (
 <div
 className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 transition-colors duration-150 ${
 isSelected
 ? "bg-violet-500/15 text-ink"
 : "text-ink-secondary hover:bg-violet-500/10 hover:text-ink"
 }`}
 key={term}
 onClick={() => {
 setQuery(term);
 handleExecuteSearch(term);
 }}
 onMouseEnter={() => setSelectedIndex(index)}
 >
 <div className="flex min-w-0 items-center gap-2.5">
 <History className="size-4 shrink-0 text-accent-fg" />
 <span className="truncate text-sm">{term}</span>
 </div>
 <div className="flex shrink-0 items-center gap-1">
 <Button
 aria-label={t("removeItem")}
 className="p-1 text-muted-ink transition-colors hover:bg-violet-500/10 hover:text-ink"
 onClick={(e) => removeRecentSearch(e, term)}
 type="button"
 >
 <X className="size-3.5" />
 </Button>
 <ArrowUpLeft
 className="size-4 text-muted-ink rtl:-scale-x-100"
 aria-hidden
 />
 </div>
 </div>
 );
 })}
 </div>,
 )
 : null}
 </div>
 );
};

SubStudy.displayName = "SubStudy";

export default SubStudy;
