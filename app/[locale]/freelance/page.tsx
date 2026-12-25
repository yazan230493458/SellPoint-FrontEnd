"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import FreelanceShell from "../components/freelance/FreelanceShell";
import ServiceCard from "../components/freelance/ServiceCard";
import ProjectCard from "../components/freelance/ProjectCard";
import BaseLink from "../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import type { FreelanceProjectCard as Project, FreelanceServiceCard as Service } from "@/lib/freelance";

const FreelanceHomePage = () => {
 const t = useTranslations("Freelance");
 const [services, setServices] = useState<Service[]>([]);
 const [projects, setProjects] = useState<Project[]>([]);
 const [error, setError] = useState("");
 const [loading, setLoading] = useState(true);

 useEffect(() => {
 let active = true;
 Promise.all([
 apiRequest<{ services: Service[] }>("/api/freelance/services?limit=6"),
 apiRequest<{ projects: Project[] }>("/api/freelance/projects?limit=6"),
 ])
 .then(([serviceResult, projectResult]) => {
 if (!active) return;
 setServices(serviceResult.services);
 setProjects(projectResult.projects);
 setError("");
 })
 .catch(() => {
 if (active) setError(t("loadFailed"));
 })
 .finally(() => {
 if (active) setLoading(false);
 });
 return () => {
 active = false;
 };
 }, [t]);

 return (
 <FreelanceShell title={t("landingTitle")} subtitle={t("landingSubtitle")}>
 <div className="grid gap-4 md:grid-cols-2">
 <BaseLink href="/freelance/services/new" className="border border-line bg-surface p-5 font-medium">{t("sellService")}</BaseLink>
 <BaseLink href="/freelance/projects/new" className="border border-line bg-surface p-5 font-medium">{t("publishProject")}</BaseLink>
 </div>
 {loading ? <div className="h-40 animate-pulse border border-line bg-raised" /> : null}
 {error ? <p className="border border-line bg-surface p-4 text-sm">{error}</p> : null}
 <section className="flex flex-col gap-4">
 <div className="flex items-center justify-between">
 <h2 className="text-xl font-semibold">{t("services")}</h2>
 <BaseLink href="/freelance/services" className="text-sm text-violet-500">{t("viewAll")}</BaseLink>
 </div>
 {services.length === 0 && !loading ? <p className="border border-line bg-surface p-6 text-sm">{t("emptyServices")}</p> : null}
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
 {services.map((service) => <ServiceCard key={service.id} service={service} />)}
 </div>
 </section>
 <section className="flex flex-col gap-4">
 <div className="flex items-center justify-between">
 <h2 className="text-xl font-semibold">{t("projects")}</h2>
 <BaseLink href="/freelance/projects" className="text-sm text-violet-500">{t("viewAll")}</BaseLink>
 </div>
 {projects.length === 0 && !loading ? <p className="border border-line bg-surface p-6 text-sm">{t("emptyProjects")}</p> : null}
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
 {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
 </div>
 </section>
 </FreelanceShell>
 );
};

export default FreelanceHomePage;
