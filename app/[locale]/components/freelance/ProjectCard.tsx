"use client";

import { useLocale, useTranslations } from "next-intl";
import BaseLink from "../ui/BaseLink";
import { formatMoney } from "@/lib/format-price";
import { categoryName, type FreelanceProjectCard } from "@/lib/freelance";

const ProjectCard = ({ project }: { project: FreelanceProjectCard }) => {
 const t = useTranslations("Freelance");
 const locale = useLocale();
 return (
 <BaseLink href={`/freelance/projects/${project.id}`} className="flex h-full flex-col gap-3 border border-line-accent bg-surface p-5 text-ink shadow-lg shadow-black/5">
 <p className="text-xs uppercase tracking-wider text-subtle">{categoryName(project.category, locale)}</p>
 <h2 className="text-lg font-semibold">{project.title}</h2>
 <p className="text-sm text-ink-secondary">{formatMoney(project.budgetMin, project.currency)} – {formatMoney(project.budgetMax, project.currency)}</p>
 <p className="text-sm">{t("days", { count: project.durationDays })} · {t("proposalCount", { count: project.proposalCount })}</p>
 <div className="mt-auto flex flex-wrap gap-2">
 {project.skills.slice(0, 4).map((skill) => (
 <span key={skill} className="border border-line px-2 py-1 text-xs">{skill}</span>
 ))}
 </div>
 </BaseLink>
 );
};

export default ProjectCard;
