"use client";
import React, { useState } from "react";
import Slogan from "../ui/Slogan";
import { useAsideStore } from "@/store/aside.store";
import {
  UserRound,
  House,
  Component,
  Settings,
  Store,
  ListOrdered,
  LayoutDashboard,
  MessageCircle,
  Bell,
  Gem,
  Mail,
  ShoppingBag,
} from "lucide-react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import Button from "../ui/Button";
import CategoriesSidePanel from "@/app/[locale]/components/ui/CategoriesSidePanel";
import { useTranslations } from "next-intl";
import { useUserStore } from "@/store/user.store";
import { useHydrated } from "@/lib/use-hydrated";
import { usePathname, useRouter } from "@/i18n/navigation";
import { features } from "@/app/[locale]/features";
import { createBorder } from "@/lib/border";
import { circle } from "@/lib/circle";

const Aside = () => {
  const t = useTranslations("HomePage.aside");
  const { isOpen, openAside, closeAside } = useAsideStore();
  const { user, isAuthenticated } = useUserStore();
  const isAllowed = user?.role === "ADMIN" || user?.role === "OWNER";
  const hydrated = useHydrated();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchType = searchParams.get("type");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const username = user?.settings.account.username?.trim() ?? "";
  const personalHref = (section: "my-chat" | "my-notifications") => {
    if (!hydrated || !isAuthenticated) return "/log-in";
    if (!username) return "/settings/account";
    return `/${section}/${encodeURIComponent(username)}`;
  };
  const chatHref = personalHref("my-chat");
  const notificationsHref = personalHref("my-notifications");
  const settingsHref = "/settings";
  const showProfile = hydrated && isAuthenticated;

  const profileMenuItems = [
    {
      id: "profile",
      label: "profile",
      href: "/settings/account",
      icon: UserRound,
    },
    ...(features.stores
      ? [{ id: "stores", label: "myStores", href: "/my-stores", icon: Store }]
      : []),
    { id: "ads", label: "myAds", href: "/my-ads", icon: ListOrdered },
 { id: "requests", label: "myRequests", href: "/my-requests", icon: ListOrdered },
 { id: "requestOffers", label: "myRequestOffers", href: "/my-request-offers", icon: ListOrdered },
    { id: "chat", label: "myChat", href: chatHref, icon: MessageCircle },
    {
      id: "notifications",
      label: "myNotifications",
      href: notificationsHref,
      icon: Bell,
    },
    { id: "settings", label: "settings", href: settingsHref, icon: Settings },
  ];

  const navLinks = [
    { id: 1, label: "Home", href: "/", icon: House },
 { id: 2, label: "Categories", href: "/search", icon: Component },
 { id: 6, label: "classifiedAds", href: "/search?type=ads", icon: ShoppingBag },
 { id: 7, label: "stores", href: "/search?type=stores", icon: Store },
 { id: 5, label: "browseRequests", href: "/requests", icon: ListOrdered },
 { id: 3, label: "Contact Us", href: "/contact", icon: Mail },
    ...(isAllowed
      ? [
          {
            id: 4,
            label: "dashboard",
            href: "/dashboard",
            icon: LayoutDashboard,
          },
        ]
      : []),
  ];

  return createBorder(
    <aside
      onMouseEnter={openAside}
      onMouseLeave={() => {
        closeAside();
        setIsDropdownOpen(false);
      }}
      className={`${
        isOpen ? "md:w-64" : "md:w-20"
      } hidden overflow-visible md:fixed md:z-50 md:flex md:inset-s-5 md:inset-y-5 md:transition-all md:duration-200 md:bg-canvas/92 md:text-ink md:flex-col md:justify-between md:p-2.5 md:backdrop-blur-md`}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {circle(30, 40, 80)}
      </div>
      <div className="relative z-10">
        <div className="flex size-11 min-w-11 items-center justify-center md:size-15 md:min-w-15">
          <Slogan
            className="flex size-full items-center justify-center"
            text={false}
          />
        </div>
        <div className="flex flex-col gap-2">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isCategories = item.label === "Categories";
            const active = isCategories
              ? isCategoriesOpen
              : item.label === "Home"
                ? pathname === "/"
                : item.label === "classifiedAds"
                  ? pathname.startsWith("/search/ad") ||
                    (pathname === "/search" && searchType === "ads")
                  : item.label === "stores"
                    ? pathname.startsWith("/search/store") ||
                      (pathname === "/search" && searchType === "stores")
                    : item.label === "browseRequests"
                      ? pathname.startsWith("/requests")
                      : item.label === "Contact Us"
                        ? pathname.startsWith("/contact")
                        : item.label === "dashboard"
                          ? pathname.startsWith("/dashboard")
                          : false;
            const itemClassName = `flex h-12 w-full items-center text-ink-secondary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 md:h-15 ${
              active ? "bg-violet-600 text-white" : "hover:bg-violet-500/15 hover:text-ink"
            }`;
            const labelClassName = `${
              isOpen
                ? "max-w-[calc(100%-60px)] w-full opacity-100"
                : "w-0 opacity-0"
            } h-full overflow-hidden flex justify-center items-center whitespace-nowrap transition-all duration-300`;

            if (isCategories) {
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-expanded={isCategoriesOpen}
                  aria-controls="aside-categories-panel"
                  aria-label={t("Categories")}
                  onClick={() => {
                    setIsCategoriesOpen((prev) => !prev);
                    setIsDropdownOpen(false);
                  }}
                  className={itemClassName}
                >
                  <div className="flex size-11 min-w-11 items-center justify-center md:size-15 md:min-w-15">
                    <Icon className="size-5" />
                  </div>
                  <div className={labelClassName}>{t(item.label)}</div>
                </button>
              );
            }

            return (
              <BaseLink
                key={item.id}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={itemClassName}
              >
                <div className="flex size-11 min-w-11 items-center justify-center md:size-15 md:min-w-15">
                  <Icon className="size-5" />
                </div>
                <div className={labelClassName}>{t(item.label)}</div>
              </BaseLink>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 flex w-full flex-col gap-2">
        {showProfile ? (
          <>
            {isDropdownOpen && isOpen && (
              <div className="absolute inset-s-[calc(100%+1rem)] -bottom-5 z-50 mb-2 flex w-70 flex-col gap-1 border border-line-accent bg-canvas p-1.5 shadow-[0_16px_32px_rgba(0,0,0,0.4)]">
                {profileMenuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <BaseLink
                      key={item.id}
                      href={item.href}
                      onClick={(event) => {
                        setIsDropdownOpen(false);
                        if (
                          item.id === "settings" &&
                          window.matchMedia("(min-width: 1024px)").matches
                        ) {
                          event.preventDefault();
                          router.push("/settings/general");
                        }
                      }}
                      className="flex h-10 items-center gap-3 px-2.5 text-ink-secondary transition-colors hover:bg-violet-500/10 hover:text-ink"
                    >
                      <Icon className="size-4 text-accent-fg" />
                      <span className="text-xs font-medium truncate">
                        {t(item.label)}
                      </span>
                    </BaseLink>
                  );
                })}
              </div>
            )}
            <Button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-expanded={isDropdownOpen}
              className="flex h-12 w-full items-center px-0 py-0 text-ink-secondary transition-colors hover:bg-violet-500/15 hover:text-ink md:h-15"
            >
              <div className="flex size-11 min-w-11 items-center justify-center md:size-15 md:min-w-15">
                <UserRound className="size-5" />
              </div>
              <div
                className={`${
                  isOpen ? "w-full opacity-100" : "w-0 opacity-0"
                } overflow-hidden flex justify-center items-center whitespace-nowrap transition-all duration-300 gap-5`}
              >
                <span className="text-sm font-medium">{t("profile")}</span>
              </div>
            </Button>
          </>
        ) : null}
        <BaseLink
          href="/plans"
          aria-label={t("premium")}
          className="flex h-12 w-full overflow-hidden border border-violet-400/30 bg-violet-600/20 p-0 text-accent-fg transition-colors hover:bg-violet-600/30 md:h-15"
        >
          <div className="flex size-11 min-w-11 items-center justify-center md:size-15 md:min-w-15">
            <Gem className="size-5 text-accent-fg" aria-hidden />
          </div>
          <span
            className={`${
              isOpen
                ? "max-w-[calc(100%-60px)] w-full opacity-100"
                : "w-0 opacity-0"
            } h-full flex items-center justify-center overflow-hidden text-sm font-semibold whitespace-nowrap transition-all duration-300`}
          >
            {t("premium")}
          </span>
        </BaseLink>
      </div>

      <CategoriesSidePanel
        open={isCategoriesOpen}
        onOpenChange={setIsCategoriesOpen}
      />
    </aside>,
  );
};

const AsideWithSearch = () => (
  <Suspense fallback={null}>
    <Aside />
  </Suspense>
);

export default AsideWithSearch;
