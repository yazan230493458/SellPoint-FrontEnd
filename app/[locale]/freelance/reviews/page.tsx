"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import FreelanceShell from "../../components/freelance/FreelanceShell";
import BaseButton from "../../components/ui/BaseButton";
import { apiRequest } from "@/lib/api";
import { freelanceInputClass } from "@/lib/freelance";

type Review = { id: number; rating: number; text: string; reply: string; reviewee: { id: number } };

const ReviewsPage = () => {
 const t = useTranslations("Freelance");
 const [reviews, setReviews] = useState<Review[]>([]);
 const [reply, setReply] = useState("");
 const [userId, setUserId] = useState<number | null>(null);
 const [error, setError] = useState("");

 const load = () => {
 void apiRequest<{ reviews: Review[] }>("/api/freelance/reviews/mine")
 .then((result) => { setReviews(result.reviews); setError(""); })
 .catch(() => setError(t("loadFailed")));
 };

 useEffect(() => {
 void apiRequest<{ reviews: Review[] }>("/api/freelance/reviews/mine")
 .then((result) => { setReviews(result.reviews); setError(""); })
 .catch(() => setError(t("loadFailed")));
 void apiRequest<{ user?: { id: number }; id?: number }>("/api/me").then((result) => setUserId(result.user?.id ?? result.id ?? null)).catch(() => undefined);
 }, [t]);

 return (
 <FreelanceShell requireAuth returnPath="/freelance/reviews" title={t("reviews")}>
 {error ? <p className="border border-line p-4 text-sm">{error}</p> : null}
 {reviews.length === 0 && !error ? <p className="border border-line bg-surface p-6 text-sm">{t("emptyReviews")}</p> : null}
 {reviews.map((review) => (
 <article key={review.id} className="grid gap-2 border border-line bg-surface p-4">
 <p>{review.rating}/5</p>
 <p className="text-sm">{review.text}</p>
 {review.reply ? <p className="text-sm text-ink-secondary">{review.reply}</p> : null}
 {userId === review.reviewee.id && !review.reply ? (
 <div className="flex gap-2">
 <input className={freelanceInputClass} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={t("reply")} />
 <BaseButton onClick={() => void apiRequest(`/api/freelance/reviews/${review.id}/reply`, { method: "POST", body: { reply } }).then(load).catch((err: Error) => setError(err.message))}>{t("reply")}</BaseButton>
 </div>
 ) : null}
 </article>
 ))}
 </FreelanceShell>
 );
};

export default ReviewsPage;
