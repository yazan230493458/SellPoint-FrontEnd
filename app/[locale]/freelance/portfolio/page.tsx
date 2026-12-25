"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../components/freelance/FreelanceShell";
import BaseButton from "../../components/ui/BaseButton";
import { apiRequest } from "@/lib/api";
import { freelanceAreaClass, freelanceInputClass } from "@/lib/freelance";

type Profile = {
 title: string;
 bio: string;
 availability: string;
 skills: Array<{ name: string }>;
 portfolio: Array<{ id: number; title: string; description: string }>;
 experience: Array<{ id: number; title: string; company: string }>;
};

const PortfolioPage = () => {
 const t = useTranslations("Freelance");
 const [profile, setProfile] = useState<Profile | null>(null);
 const [title, setTitle] = useState("");
 const [bio, setBio] = useState("");
 const [availability, setAvailability] = useState("AVAILABLE");
 const [skills, setSkills] = useState("");
 const [itemTitle, setItemTitle] = useState("");
 const [experienceTitle, setExperienceTitle] = useState("");
 const [message, setMessage] = useState("");
 const [error, setError] = useState("");
 const [loaded, setLoaded] = useState(false);

 const load = () => {
 void apiRequest<{ profile: Profile }>("/api/freelance/profile/me").then((result) => {
 setProfile(result.profile);
 setTitle(result.profile.title);
 setBio(result.profile.bio);
 setAvailability(result.profile.availability);
 setSkills(result.profile.skills.map((skill) => skill.name).join(", "));
 setError("");
 setLoaded(true);
 }).catch(() => {
 setError(t("loadFailed"));
 setLoaded(true);
 });
 };

 useEffect(() => {
 void apiRequest<{ profile: Profile }>("/api/freelance/profile/me").then((result) => {
 setProfile(result.profile);
 setTitle(result.profile.title);
 setBio(result.profile.bio);
 setAvailability(result.profile.availability);
 setSkills(result.profile.skills.map((skill) => skill.name).join(", "));
 setError("");
 setLoaded(true);
 }).catch(() => {
 setError(t("loadFailed"));
 setLoaded(true);
 });
 }, [t]);

 return (
 <FreelanceShell requireAuth returnPath="/freelance/portfolio" title={t("portfolio")} subtitle={t("portfolioSubtitle")}>
 {!loaded ? <div className="h-32 animate-pulse bg-raised" /> : null}
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 <div className="grid gap-3 border border-line bg-surface p-5">
 <input className={freelanceInputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("professionalTitle")} />
 <textarea className={freelanceAreaClass} value={bio} onChange={(e) => setBio(e.target.value)} placeholder={t("bio")} />
 <select className={freelanceInputClass} value={availability} onChange={(e) => setAvailability(e.target.value)}>
 <option value="AVAILABLE">{t("available")}</option>
 <option value="BUSY">{t("busy")}</option>
 <option value="UNAVAILABLE">{t("unavailable")}</option>
 </select>
 <input className={freelanceInputClass} value={skills} onChange={(e) => setSkills(e.target.value)} placeholder={t("skillsHint")} />
 <BaseButton onClick={() => {
 void apiRequest("/api/freelance/profile/me", {
 method: "PUT",
 body: { title, bio, availability, isPublic: true, skills: skills.split(",").map((item) => item.trim()).filter(Boolean) },
 }).then(() => { setMessage(t("saved")); load(); }).catch((err: Error) => setMessage(err.message));
 }}>{t("save")}</BaseButton>
 </div>
 <div className="grid gap-3 border border-line bg-surface p-5">
 <input className={freelanceInputClass} value={itemTitle} onChange={(e) => setItemTitle(e.target.value)} placeholder={t("portfolioTitle")} />
 <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={t("uploadImages")} onChange={(event) => {
 const file = event.target.files?.[0];
 const formData = new FormData();
 formData.append("title", itemTitle);
 if (file) formData.append("image", file);
 void apiRequest("/api/freelance/profile/me/portfolio", { method: "POST", formData }).then(load).catch((err: Error) => setMessage(err.message));
 }} />
 <input className={freelanceInputClass} value={experienceTitle} onChange={(e) => setExperienceTitle(e.target.value)} placeholder={t("professionalTitle")} />
 <BaseButton variant="outline" onClick={() => {
 void apiRequest("/api/freelance/profile/me/experience", { method: "POST", body: { title: experienceTitle } }).then(load).catch((err: Error) => setMessage(err.message));
 }}>{t("save")}</BaseButton>
 {profile?.experience.map((item) => <p key={item.id} className="text-sm">{item.title} {item.company}</p>)}
 {profile?.portfolio.map((item) => (
 <div key={item.id} className="flex justify-between border border-line p-3">
 <span>{item.title}</span>
 <BaseButton variant="outline" onClick={() => void apiRequest(`/api/freelance/profile/me/portfolio/${item.id}`, { method: "DELETE" }).then(load).catch((err: Error) => setMessage(err.message))}>{t("deleteItem")}</BaseButton>
 </div>
 ))}
 </div>
 {message ? <p className="text-sm">{message}</p> : null}
 </FreelanceShell>
 );
};

export default PortfolioPage;
