"use client";

import { useTranslations } from "next-intl";
import SubStudy from "@/app/[locale]/components/ui/SubStudy";
import { cn } from "cn";

type HeaderSearchProps = {
  className?: string;
  compact?: boolean;
};

const HeaderSearch = ({ className, compact = false }: HeaderSearchProps) => {
  const t = useTranslations("HomePage");

  return (
    <SubStudy
      placeholder={t("searchPlaceholder")}
      recentSearchesKey="header_recent_searches"
      compact
      classNameForBox={cn(
        "w-full min-w-0",
        compact ? "max-w-[11.5rem]" : undefined,
        className,
      )}
      className="text-sm"
    />
  );
};

export default HeaderSearch;
