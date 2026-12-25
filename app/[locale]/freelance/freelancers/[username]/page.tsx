"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../../components/freelance/FreelanceShell";
import BaseLink from "../../../components/ui/BaseLink";
import { apiRequest } from "@/lib/api";
import { formatMoney } from "@/lib/format-price";
import { freelanceChatHref } from "@/lib/freelance";
import { useUserStore } from "@/store/user.store";

type Profile = {
 user: { firstName: string; lastName: string; title: string; averageRating: string; completedOrders: number; username: string | null };
 bio: string;
 skills: string[];
 portfolio: Array<{ id: number; title: string; description: string }>;
 experience: Array<{ id: number; title: string; company: string }>;
 services: Array<{ id: number; title: string; price: string }>;
 reviews: Array<{ id: number; rating: number; text: string; reply: string }>;
 completedProjects: number;
};

const FreelancerProfilePage = () => {
 const t = useTranslations("Freelance");
 const params = useParams<{ username: string }>();
 const viewer = useUserStore((state) => state.user?.settings.account.username?.trim() ?? "");
 const [profile, setProfile] = useState<Profile | null>(null);
 const [error, setError] = useState("");

 useEffect(() => {
 void apiRequest<{ profile: Profile }>(`/api/freelance/profiles/${params.username}`)
 .then((result) => setProfile(result.profile))
 .catch(() => setError(t("loadFailed")));
 }, [params.username, t]);

 if (!profile) return <FreelanceShell title={t("profile")}>{error || <div className="h-32 animate-pulse bg-raised" />}</FreelanceShell>;

 return (
 <FreelanceShell title={`${profile.user.firstName} ${profile.user.lastName}`} subtitle={profile.user.title}>
 <div className="grid gap-4 border border-line bg-surface p-5">
 <p className="text-sm">{profile.bio}</p>
 <p className="text-sm">{t("rating")}: {profile.user.averageRating} · {t("completedOrders")}: {profile.user.completedOrders} · {t("completedProjects")}: {profile.completedProjects}</p>
 <div className="flex flex-wrap gap-2">{profile.skills.map((skill) => <span key={skill} className="border border-line px-2 py-1 text-xs">{skill}</span>)}</div>
 {freelanceChatHref(viewer, profile.user.username) ? <BaseLink href={freelanceChatHref(viewer, profile.user.username)}>{t("messages")}</BaseLink> : null}
 </div>
 <div className="grid gap-3 md:grid-cols-2">
 {profile.services.map((service) => (
 <BaseLink key={service.id} href={`/freelance/services/${service.id}`} className="border border-line bg-surface p-4">{service.title} · {formatMoney(service.price)}</BaseLink>
 ))}
 </div>
 {profile.portfolio.map((item) => <article key={item.id} className="border border-line p-4"><h2 className="font-medium">{item.title}</h2><p className="text-sm">{item.description}</p></article>)}
 {profile.experience.map((item) => <p key={item.id} className="text-sm">{item.title} · {item.company}</p>)}
 {profile.reviews.map((review) => <article key={review.id} className="border border-line p-3 text-sm"><p>{review.rating}/5</p><p>{review.text}</p>{review.reply ? <p>{review.reply}</p> : null}</article>)}
 </FreelanceShell>
 );
};

export default FreelancerProfilePage;
