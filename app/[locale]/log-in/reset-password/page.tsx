import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import Header from "../../components/main/Header";
import ResetPasswordForm from "./reset-password-form";
import { readServerCsrfToken } from "@/lib/csrf-server";

const ResetPasswordPage = async () => {
 const t = await getTranslations("ResetPasswordPage");
 const csrfToken = await readServerCsrfToken();

 return (
 <div className="min-h-dvh bg-transparent text-ink">
 <Header />
 <main className="mx-auto flex w-full max-w-7xl flex-col items-center gap-8 px-4 pb-8 pt-28 sm:px-6 sm:pt-36 lg:px-8">
 <div className="flex w-full max-w-xl flex-col items-center gap-3 text-center">
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("title")}</h1>
 <p className="text-sm leading-7 text-subtle sm:text-base dark:text-muted-ink">{t("description")}</p>
 </div>
 <Suspense fallback={<div className="h-40 w-full max-w-150 animate-pulse bg-raised dark:bg-raised" />}>
 <ResetPasswordForm csrfToken={csrfToken} />
 </Suspense>
 </main>
 </div>
 );
};

export default ResetPasswordPage;
