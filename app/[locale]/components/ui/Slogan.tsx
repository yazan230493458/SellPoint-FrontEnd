import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";

type SloganProps = {
  className?: string;
  text?: boolean;
};

const Slogan = ({ className, text }: SloganProps) => {
  const t = useTranslations("HomePage");
  return (
    <BaseLink
      href="/"
      aria-label={t("brand")}
      className={`flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${className ?? ""}`}
    >
      <Image
        src={"/Images/1.png"}
        className="size-8 shrink-0 object-contain"
        width={1920}
        height={1080}
        alt=""
      />
      {text ? (
        <span className="truncate text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-lg">
          {t("brand")}
        </span>
      ) : null}
    </BaseLink>
  );
};

export default Slogan;
