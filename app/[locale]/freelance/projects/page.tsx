"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import FreelanceShell from "../../components/freelance/FreelanceShell";
import ProjectCard from "../../components/freelance/ProjectCard";
import BaseButton from "../../components/ui/BaseButton";
import BaseLink from "../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { categoryName, freelanceInputClass, type FreelanceCategory, type FreelanceProjectCard } from "@/lib/freelance";

const ProjectsPage = () => {
 const t = useTranslations("Freelance");
 const locale = useLocale();
 const [q, setQ] = useState("");
 const [skill, setSkill] = useState("");
 const [categoryId, setCategoryId] = useState("");
 const [sort, setSort] = useState("newest");
 const [page, setPage] = useState(1);
 const [categories, setCategories] = useState<FreelanceCategory[]>([]);
 const [projects, setProjects] = useState<FreelanceProjectCard[]>([]);
 const [totalPages, setTotalPages] = useState(1);
 const [error, setError] = useState("");
 const [loadedKey, setLoadedKey] = useState("");
 const requestKey = `${q}|${skill}|${categoryId}|${sort}|${page}`;
 const loading = loadedKey !== requestKey;

 useEffect(() => {
 void apiRequest<{ categories: FreelanceCategory[] }>("/api/freelance/categories")
 .then((result) => setCategories(result.categories))
 .catch(() => undefined);
 }, []);

 useEffect(() => {
 const params = new URLSearchParams({ page: String(page), limit: "12", sort });
 if (q.trim()) params.set("q", q.trim());
 if (skill.trim()) params.set("skill", skill.trim());
 if (categoryId) params.set("categoryId", categoryId);
 void apiRequest<{ projects: FreelanceProjectCard[]; totalPages: number }>(`/api/freelance/projects?${params}`)
 .then((result) => {
 setProjects(result.projects);
 setTotalPages(result.totalPages || 1);
 setError("");
 setLoadedKey(requestKey);
 })
 .catch(() => {
 setError(t("loadFailed"));
 setLoadedKey(requestKey);
 });
 }, [q, skill, categoryId, sort, page, requestKey, t]);

 return (
 <FreelanceShell title={t("projects")} subtitle={t("projectsSubtitle")}>
 <div className="flex justify-end">
 <BaseLink href="/freelance/projects/new" className="border border-violet-500 bg-violet-600 px-4 py-2 text-sm text-white">{t("publishProject")}</BaseLink>
 </div>
 <div className="grid gap-3 border border-line bg-surface p-4 md:grid-cols-4">
 <input className={freelanceInputClass} value={q} onChange={(e) => { setPage(1); setQ(e.target.value); }} placeholder={t("search")} aria-label={t("search")} />
 <input className={freelanceInputClass} value={skill} onChange={(e) => { setPage(1); setSkill(e.target.value); }} placeholder={t("skill")} aria-label={t("skill")} />
 <select className={freelanceInputClass} value={categoryId} onChange={(e) => { setPage(1); setCategoryId(e.target.value); }} aria-label={t("category")}>
 <option value="">{t("allCategories")}</option>
 {categories.flatMap((category) => [category, ...(category.children ?? [])]).map((category) => <option key={category.id} value={category.id}>{categoryName(category, locale)}</option>)}
 </select>
 <select className={freelanceInputClass} value={sort} onChange={(e) => setSort(e.target.value)}>
 <option value="newest">{t("sortNewest")}</option>
 <option value="budget_desc">{t("sortBudgetDesc")}</option>
 <option value="budget_asc">{t("sortBudgetAsc")}</option>
 </select>
 </div>
 {loading ? <div className="h-40 animate-pulse border border-line bg-raised" /> : null}
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 {!loading && projects.length === 0 ? <p className="border border-line bg-surface p-6 text-sm">{t("emptyProjects")}</p> : null}
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
 {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
 </div>
 <div className="flex gap-2">
 <BaseButton disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>{t("previous")}</BaseButton>
 <BaseButton disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>{t("next")}</BaseButton>
 </div>
 </FreelanceShell>
 );
};

export default ProjectsPage;
