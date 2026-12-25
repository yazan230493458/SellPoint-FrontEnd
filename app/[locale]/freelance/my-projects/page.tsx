"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../components/freelance/FreelanceShell";
import BaseLink from "../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { freelanceStatusKey } from "@/lib/freelance";

type Project = { id: number; title: string; status: string; role: string; proposalCount: number };

const MyProjectsPage = () => {
 const t = useTranslations("Freelance");
 const [projects, setProjects] = useState<Project[]>([]);
 const [error, setError] = useState("");
 const [loaded, setLoaded] = useState(false);

 useEffect(() => {
 void apiRequest<{ projects: Project[] }>("/api/freelance/projects/mine")
 .then((result) => {
 setProjects(result.projects);
 setError("");
 setLoaded(true);
 })
 .catch(() => {
 setError(t("loadFailed"));
 setLoaded(true);
 });
 }, [t]);

 return (
 <FreelanceShell requireAuth returnPath="/freelance/my-projects" title={t("myProjects")}>
 {!loaded ? <div className="h-32 animate-pulse bg-raised" /> : null}
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 {loaded && !error && projects.length === 0 ? <p className="border border-line bg-surface p-6 text-sm">{t("emptyProjects")}</p> : null}
 {projects.map((project) => (
 <BaseLink key={project.id} href={`/freelance/projects/${project.id}`} className="flex justify-between border border-line bg-surface p-4">
 <span>{project.title}</span>
 <span className="text-sm">{project.role === "client" ? t("roleClient") : t("roleFreelancer")} · {freelanceStatusKey(project.status) ? t(freelanceStatusKey(project.status)) : project.status} · {t("proposalCount", { count: project.proposalCount })}</span>
 </BaseLink>
 ))}
 </FreelanceShell>
 );
};

export default MyProjectsPage;
