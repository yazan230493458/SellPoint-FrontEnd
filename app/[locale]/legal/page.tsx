"use client";

import { Scale } from "lucide-react";
import { useTranslations } from "next-intl";
import Header from "../components/main/Header";
import BaseLink from "../components/ui/BaseLink";
import { LEGAL_SLUGS, POLICY_UPDATED_AT, POLICY_VERSION } from "@/lib/legal-meta";

const LegalIndexPage = () => {
  const t = useTranslations("Legal");

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pb-16 pt-28 text-ink sm:px-6 sm:pt-32">
        <div className="flex items-center gap-2">
          <Scale className="size-5 text-accent-fg" aria-hidden />
          <h1 className="text-3xl font-bold tracking-tight">{t("indexTitle")}</h1>
        </div>
        <p className="text-sm leading-7 text-muted-ink">{t("indexIntro")}</p>
        <p className="text-sm text-muted-ink">
          {t("versionLabel")}: {POLICY_VERSION}
          <span className="mx-2">·</span>
          {t("updatedLabel")}: {POLICY_UPDATED_AT}
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {LEGAL_SLUGS.map((slug) => (
            <BaseLink
              key={slug}
              href={`/legal/${slug}`}
              className="border border-line-accent bg-surface px-4 py-4 text-sm font-medium text-ink hover:bg-raised"
            >
              {t(`pages.${slug}`)}
            </BaseLink>
          ))}
        </div>
      </main>
    </>
  );
};

export default LegalIndexPage;
