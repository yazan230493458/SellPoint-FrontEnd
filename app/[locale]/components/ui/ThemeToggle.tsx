"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useUserStore } from "@/store/user.store";
import { useHydrated } from "@/lib/use-hydrated";
import Button from "./Button";

const ThemeToggle = () => {
  const t = useTranslations("HomePage.header");
  const { resolvedTheme, setTheme } = useTheme();
  const updateGeneralSettings = useUserStore(
    (state) => state.updateGeneralSettings,
  );
  const hydrated = useHydrated();
  const isDark = hydrated && resolvedTheme === "dark";

  const toggleTheme = () => {
    const nextTheme = isDark ? "light" : "dark";
    setTheme(nextTheme);
    updateGeneralSettings({ theme: nextTheme });
  };

  return (
    <Button
      type="button"
      onClick={toggleTheme}
      aria-label={t("darkMode")}
      title={t("darkMode")}
      className="flex justify-center items-center size-10 shrink-0 rounded-xl px-0 text-zinc-700 shadow-none hover:bg-zinc-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-200 dark:hover:bg-zinc-700/70"
    >
      {isDark ? (
        <Sun className="size-5" aria-hidden />
      ) : (
        <Moon className="size-5" aria-hidden />
      )}
    </Button>
  );
};

export default ThemeToggle;
