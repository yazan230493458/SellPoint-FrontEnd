"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Search, X, Loader2, History, ArrowUpLeft } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import Button from "./Button";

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
        className={`flex w-full items-center rounded-xl border transition-colors duration-200 ${
          compact
            ? "h-10 bg-white px-2.5 dark:bg-zinc-900"
            : "h-12 bg-white px-4 dark:bg-zinc-900"
        } ${
          isFocused
            ? compact
              ? "border-zinc-400 ring-2 ring-zinc-400/40 dark:border-zinc-500 dark:ring-zinc-500/40"
              : "border-white ring-2 ring-black shadow-md"
            : compact
              ? "border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600"
              : "border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-600"
        }`}
      >
        <Search
          className={`${compact ? "size-4" : "h-5 w-5"} shrink-0 text-zinc-400`}
        />

        <input
          className={`${className} ${compact ? "px-2.5 sm:px-3" : "px-3"} h-full w-full border-none bg-transparent text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:ring-0 dark:text-zinc-100`}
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
              className={`h-4 w-4 animate-spin ${
                compact ? "text-zinc-400" : "text-blue-500"
              }`}
            />
          )}

          {query && !isLoading && (
            <Button
              aria-label={t("clearSearch")}
              className="rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              onClick={handleClear}
              type="button"
            >
              <X className="h-4 w-4" />
            </Button>
          )}

          {compact ? (
            <Button
              type="button"
              aria-label={t("search")}
              onClick={() => handleExecuteSearch(query)}
              className="ms-0.5 inline-flex size-8 items-center justify-center rounded-lg bg-zinc-900 text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
            >
              <Search className="size-4" aria-hidden />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => handleExecuteSearch(query)}
              className="ml-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {t("search")}
            </Button>
          )}
        </div>
      </div>

      {showDropdown && (
        <div
          className={`absolute top-full z-50 mt-2 overflow-hidden rounded-xl border py-2 ${
            compact
              ? "inset-x-0 border-zinc-200 bg-zinc-100 shadow-md dark:border-zinc-700/50 dark:bg-zinc-800"
              : "left-0 right-0 border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
          }`}
        >
          <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {t("recentSearches")}
          </div>
          {recentSearches.map((term, index) => {
            const isSelected = index === selectedIndex;
            return (
              <div
                className={`flex cursor-pointer items-center justify-between px-3 py-2 transition-colors ${
                  isSelected
                    ? compact
                      ? "bg-zinc-200/80 text-zinc-900 dark:bg-zinc-700/70 dark:text-zinc-100"
                      : "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                    : compact
                      ? "text-zinc-700 hover:bg-zinc-200/60 dark:text-zinc-300 dark:hover:bg-zinc-700/50"
                      : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/50"
                }`}
                key={term}
                onClick={() => {
                  setQuery(term);
                  handleExecuteSearch(term);
                }}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <History className="h-4 w-4 shrink-0 text-zinc-400" />
                  <span className="truncate text-sm">{term}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    aria-label={t("removeItem")}
                    className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-200 hover:text-zinc-600 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
                    onClick={(e) => removeRecentSearch(e, term)}
                    type="button"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                  <ArrowUpLeft
                    className={`h-4 w-4 text-zinc-300 dark:text-zinc-600 ${
                      compact ? "rtl:-scale-x-100" : ""
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

SubStudy.displayName = "SubStudy";

export default SubStudy;
