"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useUserStore } from "@/store/user.store";
import { useHydrated } from "@/lib/use-hydrated";

const AdminThemeToggle = () => {
 const t = useTranslations("HomePage.header");
 const { resolvedTheme, setTheme } = useTheme();
 const updateGeneralSettings = useUserStore(
 (state) => state.updateGeneralSettings,
 );
 const mounted = useHydrated();

 const isDark = !mounted || resolvedTheme !== "light";
 const label = isDark ? t("switchToLight") : t("switchToDark");

 return (
 <Button
 type="button"
 variant="ghost"
 size="icon"
 aria-label={label}
 title={label}
 aria-pressed={mounted ? isDark : undefined}
 onClick={() => {
 const nextTheme = isDark ? "light" : "dark";
 setTheme(nextTheme);
 updateGeneralSettings({ theme: nextTheme });
 }}
 >
 {isDark ? <SunIcon /> : <MoonIcon />}
 </Button>
 );
};

export default AdminThemeToggle;
