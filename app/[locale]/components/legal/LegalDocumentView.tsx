"use client";

import { useTranslations } from "next-intl";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import Header from "@/app/[locale]/components/main/Header";
import { LEGAL_SLUGS, POLICY_UPDATED_AT, POLICY_VERSION, type LegalSlug } from "@/lib/legal-meta";
import { Scale } from "lucide-react";

type Section = {
  heading: string;
  paragraphs: string[];
};

type DocumentContent = {
  title: string;
  intro: string;
  sections: Section[];
};

const LegalDocumentView = ({ slug }: { slug: LegalSlug }) => {
  const t = useTranslations("Legal");
  const docs = useTranslations("LegalDocs");
  const document = docs.raw(slug) as DocumentContent;

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pb-16 pt-28 text-ink sm:px-6 sm:pt-32">
        <div className="flex items-center gap-2 text-sm text-muted-ink">
          <Scale className="size-4 text-accent-fg" aria-hidden />
          <BaseLink href="/legal" className="hover:text-ink hover:underline">
            {t("indexTitle")}
          </BaseLink>
        </div>
        <article className="border border-line-accent bg-surface p-5 shadow-[0_0_24px_rgba(124,58,237,0.12)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight">{document.title}</h1>
          <p className="mt-3 text-sm text-muted-ink">
            {t("versionLabel")}: {POLICY_VERSION}
            <span className="mx-2">·</span>
            {t("updatedLabel")}: {POLICY_UPDATED_AT}
          </p>
          <p className="mt-5 text-sm leading-7 text-ink-secondary">{document.intro}</p>
          <div className="mt-8 flex flex-col gap-7">
            {document.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-lg font-semibold">{section.heading}</h2>
                <div className="mt-3 flex flex-col gap-3">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="text-sm leading-7 text-muted-ink">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
          <p className="mt-8 border-t border-line pt-4 text-xs leading-6 text-subtle">{t("reviewNote")}</p>
        </article>
        <nav aria-label={t("relatedLabel")} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {LEGAL_SLUGS.filter((item) => item !== slug).map((item) => (
            <BaseLink
              key={item}
              href={`/legal/${item}`}
              className="border border-line bg-surface px-3 py-2 text-sm text-muted-ink hover:text-ink"
            >
              {t(`pages.${item}`)}
            </BaseLink>
          ))}
        </nav>
      </main>
    </>
  );
};

export default LegalDocumentView;
