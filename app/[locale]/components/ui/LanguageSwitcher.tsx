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
};

const LanguageSwitcher = ({
  className,
  compact = false,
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
          "h-10 gap-2 rounded-xl px-2.5 text-zinc-700 shadow-none hover:bg-zinc-200/80 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-200 dark:hover:bg-zinc-700/70",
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
        <div className="absolute end-0 top-[calc(100%+0.5rem)] z-50 w-[min(22rem,calc(100vw-1.5rem))]">
          <LanguageSelect
            embedded
            value={locale}
            onChange={handleChange}
            className="border-zinc-200 bg-zinc-100 text-zinc-900 shadow-md dark:border-zinc-700/50 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>
      ) : null}
    </div>
  );
};

export default LanguageSwitcher;
