"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import Button from "@/app/[locale]/components/ui/Button";
import { features } from "@/app/[locale]/features";
import { loginHref } from "@/lib/auth-return";
import { useSessionGate } from "@/lib/use-hydrated";
import { cn } from "cn";

type CreateMenuButtonProps = {
 variant?: "bottom" | "header";
};

const CreateMenuButton = ({ variant = "bottom" }: CreateMenuButtonProps) => {
 const t = useTranslations("MobileNav");
 const pathname = usePathname();
 const router = useRouter();
 const { pending, isAuthenticated } = useSessionGate();
 const [createPath, setCreatePath] = useState<string | null>(null);
 const createOpen = createPath === pathname;
 const createRootRef = useRef<HTMLDivElement | null>(null);
 const createMenuId = useId();
 const createActive =
 pathname === "/create-ad" ||
 pathname === "/create-store" ||
 pathname === "/requests/create" ||
 pathname === "/freelance/services/new" ||
 pathname === "/freelance/projects/new";
 const isHeader = variant === "header";

 useEffect(() => {
 if (!createOpen) return;

 const onPointerDown = (event: MouseEvent) => {
 if (!createRootRef.current?.contains(event.target as Node)) {
 setCreatePath(null);
 }
 };
 const onKeyDown = (event: KeyboardEvent) => {
 if (event.key === "Escape") setCreatePath(null);
 };

 document.addEventListener("mousedown", onPointerDown);
 document.addEventListener("keydown", onKeyDown);
 return () => {
 document.removeEventListener("mousedown", onPointerDown);
 document.removeEventListener("keydown", onKeyDown);
 };
 }, [createOpen]);

 const tone = (active: boolean) =>
 active
 ? "text-ink dark:text-ink"
 : "text-subtle hover:text-ink dark:text-muted-ink dark:hover:text-ink";

 return (
 <div
 ref={createRootRef}
 className={cn("relative", isHeader ? "shrink-0" : "flex min-w-0 flex-1")}
 >
 {createOpen ? (
 <div
 id={createMenuId}
 role="menu"
 aria-label={t("create")}
 className={cn(
 "absolute z-30 w-52 overflow-hidden border border-line bg-surface py-1 shadow-xl dark:border-line dark:bg-surface",
 isHeader
 ? "top-[calc(100%+0.5rem)] end-0"
 : "bottom-[calc(100%+0.5rem)] left-1/2 -translate-x-1/2",
 )}
 >
 <BaseLink
 href="/create-ad"
 role="menuitem"
 className="flex w-full items-center px-4 py-2.5 text-sm text-ink-secondary hover:bg-surface dark:text-ink dark:hover:bg-raised"
 onClick={() => setCreatePath(null)}
 >
 {t("createAd")}
 </BaseLink>
 <BaseLink
 href="/requests/create"
 role="menuitem"
 className="flex w-full items-center px-4 py-2.5 text-sm text-ink-secondary hover:bg-surface dark:text-ink dark:hover:bg-raised"
 onClick={() => setCreatePath(null)}
 >
 {t("createRequest")}
 </BaseLink>
 <BaseLink
 href="/freelance/services/new"
 role="menuitem"
 className="flex w-full items-center px-4 py-2.5 text-sm text-ink-secondary hover:bg-surface dark:text-ink dark:hover:bg-raised"
 onClick={() => setCreatePath(null)}
 >
 {t("createService")}
 </BaseLink>
 <BaseLink
 href="/freelance/projects/new"
 role="menuitem"
 className="flex w-full items-center px-4 py-2.5 text-sm text-ink-secondary hover:bg-surface dark:text-ink dark:hover:bg-raised"
 onClick={() => setCreatePath(null)}
 >
 {t("publishProject")}
 </BaseLink>
 {features.stores ? (
 <BaseLink
 href="/create-store"
 role="menuitem"
 className="flex w-full items-center px-4 py-2.5 text-sm text-ink-secondary hover:bg-surface dark:text-ink dark:hover:bg-raised"
 onClick={() => setCreatePath(null)}
 >
 {t("createStore")}
 </BaseLink>
 ) : null}
 </div>
 ) : null}
 <Button
 type="button"
 aria-haspopup="menu"
 aria-expanded={createOpen}
 aria-controls={createMenuId}
 aria-label={t("create")}
 onClick={() => {
 if (pending) return;
 if (!isAuthenticated) {
 router.push(loginHref("/create-ad"));
 return;
 }
 setCreatePath(createOpen ? null : pathname);
 }}
 className={
 isHeader
 ? cn(
 "inline-flex h-10 min-w-max items-center gap-2 bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:bg-surface dark:text-ink dark:hover:bg-raised",
 createActive || createOpen
 ? "ring-2 ring-line"
 : null,
 )
 : `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10px] font-medium leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 h-auto min-h-0 w-full ${tone(createActive || createOpen)}`
 }
 >
 <Plus className={isHeader ? "size-4 shrink-0" : "size-5 shrink-0"} aria-hidden />
 <span
 className={
 isHeader
 ? "hidden sm:inline"
 : "line-clamp-2 text-center text-[10px] font-medium leading-tight"
 }
 >
 {t("create")}
 </span>
 </Button>
 </div>
 );
};

export default CreateMenuButton;
