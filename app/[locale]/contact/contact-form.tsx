"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Mail } from "lucide-react";
import Header from "../components/main/Header";
import BaseButton from "../components/ui/BaseButton";
import { apiRequest, ApiError } from "@/lib/api";
import CsrfField from "../components/ui/CsrfField";
import { LTR_VALUE_INPUT_CLASS } from "@/lib/input-direction";
import { createBorder } from "@/lib/border";
import { circle } from "@/lib/circle";

const ContactForm = ({ csrfToken }: { csrfToken: string }) => {
 const t = useTranslations("ContactPage");
 const [name, setName] = useState("");
 const [email, setEmail] = useState("");
 const [subject, setSubject] = useState("");
 const [message, setMessage] = useState("");
 const [pending, setPending] = useState(false);
 const [notice, setNotice] = useState("");
 const [error, setError] = useState("");

 const submit = (event: FormEvent) => {
 event.preventDefault();
 setPending(true);
 setNotice("");
 setError("");
 void apiRequest("/api/contact", {
 method: "POST",
 body: { name, email, subject, message },
 })
 .then(() => {
 setNotice(t("success"));
 setName("");
 setEmail("");
 setSubject("");
 setMessage("");
 })
 .catch((caught) => {
 setError(caught instanceof ApiError && caught.status === 409 ? t("duplicate") : t("error"));
 })
 .finally(() => setPending(false));
 };

 const fieldClass = "mt-1.5 h-11 w-full border border-line-accent bg-canvas px-3 text-sm text-ink outline-none transition-colors duration-150 placeholder:text-subtle focus:border-violet-400/60 focus:ring-1 focus:ring-violet-500/40";

 return (
 <>
 <Header />
 <main className="relative min-h-dvh overflow-hidden px-4 pt-32 pb-24 text-ink">
 {circle(80, 40, 140)}
 {createBorder(
 <form method="post" action="" onSubmit={submit} className="relative mx-auto flex w-full max-w-xl flex-col gap-5 bg-canvas p-6 sm:p-8">
 <CsrfField token={csrfToken} />
 <div className="flex items-center gap-2">
 <Mail className="size-5 text-accent-fg" />
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("title")}</h1>
 </div>
 <p className="text-sm leading-7 text-muted-ink">{t("subtitle")}</p>
 {notice ? <p className="text-sm text-success-fg" role="status">{notice}</p> : null}
 {error ? <p className="text-sm text-danger-fg" role="alert">{error}</p> : null}
 <label className="text-sm font-medium text-ink-secondary">
 {t("name")}
 <input required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} />
 </label>
 <label className="text-sm font-medium text-ink-secondary">
 {t("email")}
 <input required type="email" dir="ltr" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className={`${fieldClass} ${LTR_VALUE_INPUT_CLASS}`} />
 </label>
 <label className="text-sm font-medium text-ink-secondary">
 {t("subject")}
 <input required minLength={3} maxLength={120} value={subject} onChange={(event) => setSubject(event.target.value)} className={fieldClass} />
 </label>
 <label className="text-sm font-medium text-ink-secondary">
 {t("message")}
 <textarea required minLength={10} maxLength={2000} value={message} onChange={(event) => setMessage(event.target.value)} className="mt-1.5 min-h-36 w-full border border-line-accent bg-canvas px-3 py-2 text-sm text-ink outline-none transition-colors duration-150 focus:border-violet-400/60 focus:ring-1 focus:ring-violet-500/40" />
 </label>
 <BaseButton type="submit" loading={pending} disabled={pending} className="h-12 w-full justify-center">
 {pending ? t("sending") : t("submit")}
 </BaseButton>
 </form>,
 )}
 </main>
 </>
 );
};

export default ContactForm;
