"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import FreelanceShell from "../../../components/freelance/FreelanceShell";
import BaseButton from "../../../components/ui/BaseButton";
import BaseLink from "../../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { isSafeCheckoutUrl } from "@/lib/safe-href";
import { loginHref } from "@/lib/auth-return";
import { formatMoney } from "@/lib/format-price";
import { useSessionGate } from "@/lib/use-hydrated";
import { freelanceAreaClass, freelanceChatHref, freelanceInputClass, freelanceStatusKey } from "@/lib/freelance";
import { useUserStore } from "@/store/user.store";

type ProjectDetail = {
 id: number;
 title: string;
 description: string;
 budgetMin: string;
 budgetMax: string;
 currency: string;
 status: string;
 skills: string[];
 isClient: boolean;
 isFreelancer: boolean;
 isFavorite: boolean;
 myProposal: { id: number; status: string } | null;
 milestones: Array<{ id: number; title: string; amount: string; status: string }>;
 deliveries: Array<{ id: number; message: string; fileUrl: string }>;
 attachments: Array<{ id: number; url: string }>;
 review: { id: number } | null;
 revisions: Array<{ id: number; message: string }>;
 client: { username: string | null };
 freelancer: { username: string | null } | null;
};

type Proposal = {
 id: number;
 coverLetter: string;
 amount: string;
 deliveryDays: number;
 status: string;
 freelancer: { firstName: string; lastName: string; username: string | null };
};

const ProjectDetailPage = () => {
 const t = useTranslations("Freelance");
 const params = useParams<{ id: string }>();
 const router = useRouter();
 const { isAuthenticated } = useSessionGate();
 const username = useUserStore((state) => state.user?.settings.account.username?.trim() ?? "");
 const [project, setProject] = useState<ProjectDetail | null>(null);
 const [proposals, setProposals] = useState<Proposal[]>([]);
 const [coverLetter, setCoverLetter] = useState("");
 const [amount, setAmount] = useState("");
 const [deliveryDays, setDeliveryDays] = useState("7");
 const [message, setMessage] = useState("");
 const [rating, setRating] = useState("5");
 const [error, setError] = useState("");

 const load = () => {
 void apiRequest<{ project: ProjectDetail }>(`/api/freelance/projects/${params.id}`)
 .then((result) => {
 setProject(result.project);
 if (result.project.isClient) {
 void apiRequest<{ proposals: Proposal[] }>(`/api/freelance/projects/${params.id}/proposals`)
 .then((proposalResult) => setProposals(proposalResult.proposals))
 .catch(() => undefined);
 }
 })
 .catch(() => setError(t("loadFailed")));
 };

 useEffect(() => {
 void apiRequest<{ project: ProjectDetail }>(`/api/freelance/projects/${params.id}`)
 .then((result) => {
 setProject(result.project);
 if (result.project.isClient) {
 void apiRequest<{ proposals: Proposal[] }>(`/api/freelance/projects/${params.id}/proposals`)
 .then((proposalResult) => setProposals(proposalResult.proposals))
 .catch(() => undefined);
 }
 })
 .catch(() => setError(t("loadFailed")));
 }, [params.id, t]);

 if (!project) return <FreelanceShell title={t("projects")}>{error || <div className="h-40 animate-pulse bg-raised" />}</FreelanceShell>;

 const partner = project.isClient ? project.freelancer?.username : project.client.username;
 const chatHref = project.freelancer ? freelanceChatHref(username, partner, { projectId: project.id }) : "";
 const acceptingProposals = ["PUBLISHED", "RECEIVING_PROPOSALS"].includes(project.status);

 return (
 <FreelanceShell title={project.title} subtitle={`${formatMoney(project.budgetMin, project.currency)} – ${formatMoney(project.budgetMax, project.currency)}`}>
 <div className="grid gap-4 border border-line bg-surface p-5">
 <p className="whitespace-pre-wrap text-sm leading-7">{project.description}</p>
 <p className="text-sm">{freelanceStatusKey(project.status) ? t(freelanceStatusKey(project.status)) : project.status}</p>
 <div className="flex flex-wrap gap-2">{project.skills.map((skill) => <span key={skill} className="border border-line px-2 py-1 text-xs">{skill}</span>)}</div>
 {project.attachments?.map((item) => (
 <a key={item.id} className="text-sm text-violet-500" href={item.url}>{t("openFile")}</a>
 ))}
 {project.isClient && ["DRAFT", "PUBLISHED", "RECEIVING_PROPOSALS"].includes(project.status) ? <BaseLink href={`/freelance/projects/${project.id}/edit`}>{t("editProject")}</BaseLink> : null}
 {project.isClient && ["DRAFT", "PUBLISHED", "RECEIVING_PROPOSALS", "IN_PROGRESS"].includes(project.status) ? (
 <BaseButton variant="outline" onClick={() => void apiRequest(`/api/freelance/projects/${project.id}/cancel`, { method: "POST" }).then(load).catch((err: Error) => setError(err.message))}>{t("cancelProject")}</BaseButton>
 ) : null}
 <BaseButton variant="outline" onClick={() => {
 if (!isAuthenticated) { router.push(loginHref(`/freelance/projects/${params.id}`)); return; }
 void apiRequest(`/api/freelance/projects/${params.id}/favorite`, { method: "POST" }).then(load).catch((err: Error) => setError(err.message));
 }}>{project.isFavorite ? t("unfavorite") : t("favorite")}</BaseButton>
 {chatHref ? <BaseLink href={chatHref}>{t("messages")}</BaseLink> : null}
 </div>

 {!project.isClient && !project.myProposal && acceptingProposals ? (
 <div className="grid gap-3 border border-line bg-surface p-5">
 <h2 className="font-semibold">{t("submitProposal")}</h2>
 <textarea className={freelanceAreaClass} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} placeholder={t("coverLetter")} />
 <input className={freelanceInputClass} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={t("price")} />
 <input className={freelanceInputClass} value={deliveryDays} onChange={(e) => setDeliveryDays(e.target.value)} placeholder={t("deliveryDays")} />
 <BaseButton onClick={() => {
 if (!isAuthenticated) { router.push(loginHref(`/freelance/projects/${params.id}`)); return; }
 void apiRequest(`/api/freelance/projects/${params.id}/proposals`, {
 method: "POST",
 body: { coverLetter, amount: Number(amount), deliveryDays: Number(deliveryDays) },
 }).then(load).catch((err: Error) => setError(err.message));
 }}>{t("submitProposal")}</BaseButton>
 </div>
 ) : null}

 {project.isClient ? (
 <div className="grid gap-3">
 {proposals.map((proposal) => (
 <article key={proposal.id} className="border border-line bg-surface p-4">
 <p className="font-medium">{proposal.freelancer.firstName} {proposal.freelancer.lastName}</p>
 {proposal.freelancer.username ? <BaseLink href={`/freelance/freelancers/${proposal.freelancer.username}`}>{t("viewProfile")}</BaseLink> : null}
 <p className="text-sm">{proposal.coverLetter}</p>
 <p>{formatMoney(proposal.amount, project.currency)} · {t("days", { count: proposal.deliveryDays })} · {freelanceStatusKey(proposal.status) ? t(freelanceStatusKey(proposal.status)) : proposal.status}</p>
 {proposal.status === "PENDING" ? (
 <div className="mt-2 flex gap-2">
 <BaseButton onClick={() => void apiRequest(`/api/freelance/proposals/${proposal.id}/award`, { method: "POST" }).then(load).catch((err: Error) => setError(err.message))}>{t("award")}</BaseButton>
 <BaseButton variant="outline" onClick={() => void apiRequest(`/api/freelance/proposals/${proposal.id}/reject`, { method: "POST" }).then(load).catch((err: Error) => setError(err.message))}>{t("reject")}</BaseButton>
 </div>
 ) : null}
 </article>
 ))}
 </div>
 ) : null}

 {project.milestones.map((milestone) => (
 <div key={milestone.id} className="flex items-center justify-between border border-line bg-surface p-4">
 <p>{milestone.title} · {formatMoney(milestone.amount, project.currency)} · {freelanceStatusKey(milestone.status) ? t(freelanceStatusKey(milestone.status)) : milestone.status}</p>
 {project.isClient && milestone.status === "PENDING" ? (
 <BaseButton onClick={() => {
 void apiRequest<{ checkout: { checkoutUrl: string | null } | null; message: string }>(`/api/freelance/projects/${project.id}/milestones/${milestone.id}/checkout`, {
 method: "POST",
 body: { paymentMethod: "mada", locale: document.documentElement.lang.startsWith("ar") ? "ar" : "en" },
 }).then((result) => {
 if (isSafeCheckoutUrl(result.checkout?.checkoutUrl)) window.location.assign(result.checkout.checkoutUrl);
 else setError(t("providerUnavailable"));
 }).catch((err: Error) => setError(err.message));
 }}>{t("payMilestone")}</BaseButton>
 ) : null}
 </div>
 ))}

 {project.isFreelancer && project.status === "IN_PROGRESS" ? (
 project.milestones.some((milestone) => milestone.status === "FUNDED") ? (
 <BaseButton onClick={() => void apiRequest(`/api/freelance/projects/${project.id}/deliver`, { method: "POST", body: { message: message || t("deliveredNote") } }).then(load).catch((err: Error) => setError(err.message))}>{t("deliver")}</BaseButton>
 ) : <p className="text-sm text-ink-secondary">{t("paymentRequired")}</p>
 ) : null}
 {project.isFreelancer && project.deliveries.length > 0 ? (
 <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={t("uploadImages")} onChange={(event) => {
 const file = event.target.files?.[0];
 if (!file) return;
 const formData = new FormData();
 formData.append("images", file);
 void apiRequest(`/api/freelance/projects/${project.id}/deliveries/files`, { method: "POST", formData }).then(load).catch((err: Error) => setError(err.message));
 }} />
 ) : null}
 {project.isClient && project.status === "DELIVERED" ? (
 <div className="flex gap-2">
 <BaseButton onClick={() => void apiRequest(`/api/freelance/projects/${project.id}/accept`, { method: "POST" }).then(load).catch((err: Error) => setError(err.message))}>{t("accept")}</BaseButton>
 <BaseButton variant="outline" onClick={() => void apiRequest(`/api/freelance/projects/${project.id}/revision`, { method: "POST", body: { message: message || t("revisionNote") } }).then(load).catch((err: Error) => setError(err.message))}>{t("requestRevision")}</BaseButton>
 </div>
 ) : null}
 {project.deliveries.map((delivery) => (
 <div key={delivery.id} className="border border-line p-3 text-sm">
 <p>{delivery.message}</p>
 {delivery.fileUrl ? <a className="text-violet-500" href={`/api/freelance/projects/${project.id}/files/${encodeURIComponent(delivery.fileUrl)}`}>{t("openFile")}</a> : null}
 </div>
 ))}
 {project.revisions?.map((revision) => <p key={revision.id} className="border border-line p-3 text-sm">{revision.message}</p>)}
 <textarea className={freelanceAreaClass} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t("deliveryMessage")} />
 {project.isClient && project.status === "COMPLETED" && !project.review ? (
 <div className="flex gap-2">
 <input className="h-11 w-20 border border-line bg-surface px-2" value={rating} onChange={(e) => setRating(e.target.value)} aria-label={t("rating")} />
 <BaseButton onClick={() => void apiRequest(`/api/freelance/projects/${project.id}/review`, { method: "POST", body: { rating: Number(rating), text: message } }).then(load).catch((err: Error) => setError(err.message))}>{t("submitReview")}</BaseButton>
 </div>
 ) : null}
 {error ? <p className="text-sm text-red-500">{error}</p> : null}
 <p className="text-xs text-ink-secondary">{t("paymentNote")}</p>
 </FreelanceShell>
 );
};

export default ProjectDetailPage;
