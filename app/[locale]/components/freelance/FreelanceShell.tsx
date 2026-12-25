"use client";

import { useEffect } from "react";
import { Briefcase, FolderKanban, LayoutDashboard, MessageCircle, Star, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import Header from "../main/Header";
import BaseLink from "../ui/BaseLink";
import { loginHref } from "@/lib/auth-return";
import { useSessionGate } from "@/lib/use-hydrated";
import { useUserStore } from "@/store/user.store";

const links = [
 { href: "/freelance", key: "overview", icon: LayoutDashboard },
 { href: "/freelance/services", key: "services", icon: Briefcase },
 { href: "/freelance/projects", key: "projects", icon: FolderKanban },
 { href: "/freelance/dashboard", key: "dashboard", icon: LayoutDashboard },
 { href: "/freelance/my-services", key: "myServices", icon: Briefcase },
 { href: "/freelance/orders", key: "orders", icon: Briefcase },
 { href: "/freelance/proposals", key: "proposals", icon: FolderKanban },
 { href: "/freelance/portfolio", key: "portfolio", icon: Star },
 { href: "/freelance/earnings", key: "earnings", icon: Wallet },
 { href: "/freelance/reviews", key: "reviews", icon: Star },
] as const;

const FreelanceShell = ({
 title,
 subtitle,
 children,
 requireAuth = false,
 returnPath = "/freelance/dashboard",
}: {
 title: string;
 subtitle?: string;
 children: React.ReactNode;
 requireAuth?: boolean;
 returnPath?: string;
}) => {
 const t = useTranslations("Freelance");
 const router = useRouter();
 const { pending, isAuthenticated } = useSessionGate();
 const username = useUserStore((state) => state.user?.settings.account.username?.trim() ?? "");
 const chatHref = username ? `/my-chat/${encodeURIComponent(username)}` : "/log-in";
 const waiting = requireAuth && (pending || !isAuthenticated);

 useEffect(() => {
 if (!requireAuth || pending || isAuthenticated) return;
 router.replace(loginHref(returnPath));
 }, [requireAuth, pending, isAuthenticated, returnPath, router]);

 return (
 <>
 <Header />
 <main className="min-h-dvh bg-canvas px-4 pb-28 pt-28 text-ink sm:px-6 md:pb-16 lg:px-8">
 <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
 <div className="flex flex-col gap-3 border border-line bg-surface p-5 sm:p-6">
 <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">{t("eyebrow")}</p>
 <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
 {subtitle ? <p className="max-w-3xl text-sm text-ink-secondary">{subtitle}</p> : null}
 <nav aria-label={t("navLabel")} className="flex gap-2 overflow-x-auto pb-1">
 {links.map((item) => {
 const Icon = item.icon;
 return (
 <BaseLink
 key={item.href}
 href={item.href}
 className="inline-flex shrink-0 items-center gap-2 border border-line bg-raised px-3 py-2 text-xs font-medium text-ink hover:border-violet-500/40"
 >
 <Icon className="size-3.5" aria-hidden />
 {t(item.key)}
 </BaseLink>
 );
 })}
 <BaseLink
 href={chatHref}
 className="inline-flex shrink-0 items-center gap-2 border border-line bg-raised px-3 py-2 text-xs font-medium text-ink hover:border-violet-500/40"
 >
 <MessageCircle className="size-3.5" aria-hidden />
 {t("messages")}
 </BaseLink>
 </nav>
 </div>
 {waiting ? (
 <div className="grid gap-3" aria-busy="true" aria-live="polite">
 <p className="sr-only">{t("loading")}</p>
 <div className="h-40 animate-pulse bg-raised motion-reduce:animate-none" />
 <div className="h-24 animate-pulse bg-raised motion-reduce:animate-none" />
 </div>
 ) : children}
 </div>
 </main>
 </>
 );
};

export default FreelanceShell;
