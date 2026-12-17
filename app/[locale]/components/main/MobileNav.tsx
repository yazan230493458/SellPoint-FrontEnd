"use client";

import React from "react";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { useUserStore } from "@/store/user.store";
import { useHydrated } from "@/lib/use-hydrated";
import { Bell, House, MessageCircle, Search } from "lucide-react";
import CreateMenuButton from "./CreateMenuButton";

const itemClass =
  "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500";

const MobileNav = () => {
  const t = useTranslations("MobileNav");
  const pathname = usePathname();
  const { user, isAuthenticated } = useUserStore();
  const hydrated = useHydrated();
  const username = user?.settings.account.username?.trim() ?? "";
  const personalHref = (path: "my-notifications" | "my-chat") => {
    if (!hydrated || !isAuthenticated) return "/log-in";
    if (!username) return "/settings/account";
    return `/${path}/${encodeURIComponent(username)}`;
  };

  const links = [
    {
      id: "home",
      label: t("home"),
      href: "/",
      icon: House,
      active: pathname === "/",
    },
    {
      id: "notifications",
      label: t("notifications"),
      href: personalHref("my-notifications"),
      icon: Bell,
      active: pathname.startsWith("/my-notifications"),
    },
    {
      id: "search",
      label: t("search"),
      href: "/search",
      icon: Search,
      active: pathname.startsWith("/search"),
    },
    {
      id: "messages",
      label: t("messages"),
      href: personalHref("my-chat"),
      icon: MessageCircle,
      active: pathname.startsWith("/my-chat"),
    },
  ] as const;

  const tone = (active: boolean) =>
    active
      ? "text-zinc-950 dark:text-zinc-50"
      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100";

  return (
    <nav
      data-mobile-nav
      aria-label={t("label")}
      className="fixed inset-x-0 bottom-0 z-40 h-[var(--mobile-nav-height)] border-t border-zinc-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden dark:border-zinc-800 dark:bg-zinc-950/95"
    >
      <div className="mx-auto flex h-full max-w-lg items-stretch justify-between gap-1">
        {links.slice(0, 2).map((item) => {
          const Icon = item.icon;
          return (
            <BaseLink
              key={item.id}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`${itemClass} ${tone(item.active)}`}
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className="line-clamp-2 text-center">{item.label}</span>
            </BaseLink>
          );
        })}

        <CreateMenuButton />

        {links.slice(2).map((item) => {
          const Icon = item.icon;
          return (
            <BaseLink
              key={item.id}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`${itemClass} ${tone(item.active)}`}
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className="line-clamp-2 text-center">{item.label}</span>
            </BaseLink>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;
