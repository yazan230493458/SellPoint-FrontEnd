"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../components/freelance/FreelanceShell";
import BaseButton from "../../components/ui/BaseButton";
import BaseLink from "../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { formatMoney } from "@/lib/format-price";
import { freelanceInputClass, freelanceStatusKey } from "@/lib/freelance";

type Proposal = { id: number; status: string; amount: string; deliveryDays: number; project: { id: number; title: string } };

const ProposalsPage = () => {
 const t = useTranslations("Freelance");
 const [proposals, setProposals] = useState<Proposal[]>([]);
 const [drafts, setDrafts] = useState<Record<number, string>>({});
 const [error, setError] = useState("");
 const [loaded, setLoaded] = useState(false);

 const load = () => {
 void apiRequest<{ proposals: Proposal[] }>("/api/freelance/proposals/mine")
 .then((result) => {
 setProposals(result.proposals);
 setError("");
 setLoaded(true);
 })
 .catch(() => {
 setError(t("loadFailed"));
 setLoaded(true);
 });
 };

 useEffect(() => {
 void apiRequest<{ proposals: Proposal[] }>("/api/freelance/proposals/mine")
 .then((result) => {
 setProposals(result.proposals);
 setError("");
 setLoaded(true);
 })
 .catch(() => {
 setError(t("loadFailed"));
 setLoaded(true);
 });
 }, [t]);

 return (
 <FreelanceShell requireAuth returnPath="/freelance/proposals" title={t("proposals")}>
 {!loaded ? <div className="h-32 animate-pulse bg-raised" /> : null}
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 {loaded && !error && proposals.length === 0 ? <p className="border border-line bg-surface p-6 text-sm">{t("emptyProposals")}</p> : null}
 {proposals.map((proposal) => (
 <div key={proposal.id} className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface p-4">
 <BaseLink href={`/freelance/projects/${proposal.project.id}`}>{proposal.project.title}</BaseLink>
 <span className="text-sm">{freelanceStatusKey(proposal.status) ? t(freelanceStatusKey(proposal.status)) : proposal.status} · {formatMoney(proposal.amount)} · {t("days", { count: proposal.deliveryDays })}</span>
 {proposal.status === "PENDING" ? (
 <div className="flex gap-2">
 <input className={freelanceInputClass} value={drafts[proposal.id] ?? proposal.amount} onChange={(event) => setDrafts((current) => ({ ...current, [proposal.id]: event.target.value }))} aria-label={t("price")} />
 <BaseButton variant="outline" onClick={() => void apiRequest(`/api/freelance/proposals/${proposal.id}`, { method: "PATCH", body: { amount: Number(drafts[proposal.id] ?? proposal.amount) } }).then(load).catch((err: Error) => setError(err.message))}>{t("save")}</BaseButton>
 <BaseButton variant="outline" onClick={() => void apiRequest(`/api/freelance/proposals/${proposal.id}/withdraw`, { method: "POST" }).then(load).catch((err: Error) => setError(err.message))}>{t("withdraw")}</BaseButton>
 </div>
 ) : null}
 </div>
 ))}
 </FreelanceShell>
 );
};

export default ProposalsPage;
