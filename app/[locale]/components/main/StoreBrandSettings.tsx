"use client";

import React from "react";
import { Type } from "lucide-react";
import { useTranslations } from "next-intl";

type StoreBrandSettingsProps = {
 storeName: string;
 setStoreName: (name: string) => void;
};

export const StoreBrandSettings: React.FC<StoreBrandSettingsProps> = ({
 storeName,
 setStoreName,
}) => {
 const t = useTranslations("StoreEditor");

 return (
 <div className="p-4 bg-surface border border-line-accent space-y-2 shadow-lg">
 <label className="text-xs font-black uppercase tracking-wider text-subtle dark:text-muted-ink flex items-center gap-1.5">
 <Type className="w-4 h-4" /> {t("brandName")}
 </label>
 <input
 type="text"
 value={storeName}
 onChange={(e) => setStoreName(e.target.value)}
 placeholder={t("brandPlaceholder")}
 className="w-full px-4 py-2.5 text-sm font-bold border border-line-accent bg-surface text-ink outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
 />
 <p className="text-[10px] text-subtle dark:text-muted-ink">
 {t("brandHelp")}
 </p>
 </div>
 );
};
