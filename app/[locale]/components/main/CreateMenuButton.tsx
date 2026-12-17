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
    pathname === "/create-ad" || pathname === "/create-store";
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
      ? "text-zinc-950 dark:text-zinc-50"
      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100";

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
            "absolute z-30 w-44 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-xl dark:border-zinc-700 dark:bg-zinc-900",
            isHeader
              ? "top-[calc(100%+0.5rem)] end-0"
              : "bottom-[calc(100%+0.5rem)] left-1/2 -translate-x-1/2",
          )}
        >
          <BaseLink
            href="/create-ad"
            role="menuitem"
            className="flex w-full items-center px-4 py-2.5 text-sm text-zinc-800 hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-zinc-800"
            onClick={() => setCreatePath(null)}
          >
            {t("createAd")}
          </BaseLink>
          {features.stores ? (
            <BaseLink
              href="/create-store"
              role="menuitem"
              className="flex w-full items-center px-4 py-2.5 text-sm text-zinc-800 hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-zinc-800"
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
                "inline-flex h-10 min-w-max items-center gap-2 rounded-xl bg-zinc-900 px-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200",
                createActive || createOpen
                  ? "ring-2 ring-zinc-400/70"
                  : null,
              )
            : `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 h-auto min-h-0 w-full ${tone(createActive || createOpen)}`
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
