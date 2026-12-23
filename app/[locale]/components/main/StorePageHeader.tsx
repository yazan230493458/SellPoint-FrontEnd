"use client";

import React from "react";
import { Layout, Eye, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import Button from "../ui/Button";

type StorePageHeaderProps = {
 isPreview: boolean;
 onTogglePreview: () => void;
 onSave: () => void;
};

export const StorePageHeader: React.FC<StorePageHeaderProps> = ({
 isPreview,
 onTogglePreview,
 onSave,
}) => {
 const t = useTranslations("StoreEditor");

 return (
 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-line">
 <div className="flex flex-col space-y-1">
 <h1 className="text-3xl font-extrabold tracking-tight text-ink flex items-center gap-2.5">
 <Layout className="w-8 h-8 text-ink" />
 <span>{t("customizeTitle")}</span>
 </h1>
 <p className="text-sm text-subtle dark:text-muted-ink font-medium">
 {t("customizeSubtitle")}
 </p>
 </div>

 <div className="flex items-center gap-3">
 <Button
 type="button"
 onClick={onTogglePreview}
 className="inline-flex items-center gap-2 px-5 py-2.5 bg-surface text-ink hover:bg-raised dark:bg-raised dark:text-ink dark:hover:bg-raised font-semibold text-sm transition-colors duration-200 border border-line-accent cursor-pointer shadow-lg"
 >
 <Eye className="w-4 h-4" />
 <span>{isPreview ? t("editMode") : t("livePreview")}</span>
 </Button>

 <Button
 type="button"
 onClick={onSave}
 className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white hover:bg-violet-500 shadow-[0_0_18px_rgba(124,58,237,0.28)] font-semibold text-sm transition-colors duration-200 shadow-lg cursor-pointer"
 >
 <Check className="w-4 h-4 stroke-3" />
 <span>{t("saveLayout")}</span>
 </Button>
 </div>
 </div>
 );
};
