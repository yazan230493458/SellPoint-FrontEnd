"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import BaseButton from "./BaseButton";
import Button from "./Button";
import { cn } from "cn";
import { useTranslations } from "next-intl";
import Dropdown from "../ui/Dropdown";
import { apiRequest } from "@/lib/api";
import { useUserStore } from "@/store/user.store";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  CirclePlus,
  ChevronDown,
  List,
  LogOut,
  Bell,
  UserRound,
  Settings,
  Gem,
  MessagesCircle,
  LayoutGrid,
  Users,
  MessageSquare,
  Calendar,
  Megaphone,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import AccountSwitcher from "@/app/[locale]/components/ui/AccountSwitcher";
import CategoriesMenu from "@/app/[locale]/components/ui/CategoriesMenu";
import { cssUrl, isSafeImageSrc } from "@/lib/safe-href";
import { useHydrated } from "@/lib/use-hydrated";
import { clearAllStores } from "@/store/clear-stores";
import { features } from "@/app/[locale]/features";
import { useNotificationStore } from "@/store/notification.store";
import HeaderSearch from "../main/HeaderSearch";

export const communityItems = [
  {
    id: 1,
    titleKey: "communityList.forums",
    href: "/search",
    icon: MessageSquare,
  },
  {
    id: 2,
    titleKey: "communityList.groups",
    href: "/search",
    icon: Users,
  },
  {
    id: 3,
    titleKey: "communityList.events",
    href: "/search",
    icon: Calendar,
  },
  {
    id: 4,
    titleKey: "communityList.announcements",
    href: "/search",
    icon: Megaphone,
  },
  {
    id: 5,
    titleKey: "communityList.support",
    href: "/search",
    icon: HelpCircle,
  },
  {
    id: 6,
    titleKey: "communityList.stories",
    href: "/search",
    icon: Sparkles,
  },
];

export const authButtons = [
  { href: "/log-in", mobileIcon: UserRound, titleKey: "login" },
  {
    href: "/registration",
    mobileIcon: CirclePlus,
    titleKey: "registration",
  },
];

export const actionButtons = [
  { href: "/create-ad", titleKey: "createAdd" },
  { href: "/create-store", titleKey: "createStore" },
];

export const getProfileMenuItems = (
  username: string,
  role?: string | null,
) => [
  { href: `/profile/${username}`, icon: UserRound, titleKey: "profile" },
  { href: "/my-stores", icon: List, titleKey: "myStores" },
  { href: "/my-ads", icon: List, titleKey: "myAds" },
  {
    href: username
      ? `/my-chat/${encodeURIComponent(username)}`
      : "/settings/account",
    icon: MessagesCircle,
    titleKey: "myChat",
  },
  {
    href: username
      ? `/my-notifications/${encodeURIComponent(username)}`
      : "/settings/account",
    icon: Bell,
    titleKey: "myNotifications",
  },
  ...(role === "ADMIN" || role === "OWNER"
    ? [{ href: "/dashboard", icon: LayoutGrid, titleKey: "Dashboard" }]
    : []),
  { href: "/settings", icon: Settings, titleKey: "settings" },
  { href: "/plans", icon: Gem, titleKey: "premium" },
];

const navLinkClass = (active: boolean) =>
  cn(
    "inline-flex h-10 items-center whitespace-nowrap rounded-lg px-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400",
    active
      ? "bg-white text-zinc-950 dark:bg-zinc-900/70 dark:text-white"
      : "text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-700/60 dark:hover:text-white",
  );

const iconActionClass =
  "relative inline-flex size-10 items-center justify-center rounded-xl text-zinc-700 transition-colors hover:bg-zinc-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-200 dark:hover:bg-zinc-700/70";

const getUserAccount = (
  user: {
    settings?: {
      account?: {
        firstName?: string;
        lastName?: string;
        email?: string;
        username?: string;
        avatarUrl?: string;
      };
    };
  } | null,
) => {
  return user?.settings?.account || {};
};

const Navbar = () => {
  const t = useTranslations("HomePage.header");
  const pathname = usePathname();
  const { user, isAuthenticated } = useUserStore();
  const hydrated = useHydrated();
  const showAccount = hydrated && isAuthenticated;
  const unreadCount = useNotificationStore((state) =>
    hydrated ? state.getUnreadCount() : 0,
  );

  const categoriesButtonRef = useRef<HTMLAnchorElement | null>(null);
  const categoriesMenuRef = useRef<HTMLDivElement | null>(null);
  const profileButtonRef = useRef<HTMLButtonElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  const [isOpenCategories, setIsOpenCategories] = useState(false);
  const [isOpenProfile, setIsOpenProfile] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const handleClickOutSide = (event: MouseEvent) => {
      const target = event.target as Node | null;

      if (
        isOpenCategories &&
        categoriesButtonRef.current &&
        categoriesMenuRef.current &&
        !categoriesButtonRef.current.contains(target as Node) &&
        !categoriesMenuRef.current.contains(target as Node)
      ) {
        setIsOpenCategories(false);
      }

      if (
        isOpenProfile &&
        profileButtonRef.current &&
        profileMenuRef.current &&
        !profileButtonRef.current.contains(target as Node) &&
        !profileMenuRef.current.contains(target as Node)
      ) {
        setIsOpenProfile(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpenCategories(false);
      setIsOpenProfile(false);
    };

    window.addEventListener("click", handleClickOutSide, true);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("click", handleClickOutSide, true);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpenCategories, isOpenProfile]);

  const userAccount = getUserAccount(user);

  const firstName =
    typeof userAccount.firstName === "string" ? userAccount.firstName : "";
  const lastName =
    typeof userAccount.lastName === "string" ? userAccount.lastName : "";
  const email = typeof userAccount.email === "string" ? userAccount.email : "";
  const username =
    typeof userAccount.username === "string" ? userAccount.username : "";
  const avatarUrl = isSafeImageSrc(userAccount.avatarUrl)
    ? userAccount.avatarUrl
    : undefined;
  const avatarAlt = firstName || t("user");
  const renderAvatar = () =>
    avatarUrl ? (
      avatarUrl.startsWith("data:") ? (
        <div
          role="img"
          aria-label={avatarAlt}
          className="h-full w-full bg-cover bg-center"
          style={{ backgroundImage: cssUrl(avatarUrl) }}
        />
      ) : (
        <Image
          src={avatarUrl}
          alt={avatarAlt}
          width={48}
          height={48}
          className="h-full w-full object-cover"
        />
      )
    ) : null;

  const role = useUserStore((state) => state.user?.role);
  const profileMenuItems = getProfileMenuItems(username, role);
  const notificationsHref =
    showAccount && username
      ? `/my-notifications/${encodeURIComponent(username)}`
      : "/log-in";
  return (
    <nav
      aria-label={t("primaryNav")}
      className="flex h-full min-w-0 flex-1 items-center text-zinc-900 dark:text-zinc-100"
    >
      <ul className="relative flex h-full shrink-0 items-center gap-0.5 pe-1 lg:gap-1 lg:pe-2">
        <li>
          <BaseLink
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={navLinkClass(pathname === "/")}
          >
            {t("Home")}
          </BaseLink>
        </li>
        <li className="relative">
          <BaseLink
            ref={categoriesButtonRef}
            onClick={(e: React.MouseEvent) => {
              e.preventDefault();
              setIsOpenCategories((prev) => !prev);
              setIsOpenProfile(false);
            }}
            href="#"
            className={cn(
              navLinkClass(isOpenCategories),
              "flex items-center gap-1.5",
            )}
            tabIndex={0}
            role="button"
            aria-haspopup="true"
            aria-expanded={isOpenCategories}
            aria-controls="categories-dropdown"
          >
            <span>{t("Categories")}</span>
            <ChevronDown
              className={cn(
                "size-4 transition-transform duration-200",
                isOpenCategories && "rotate-180",
              )}
              aria-hidden
            />
          </BaseLink>
          <Dropdown
            ref={categoriesMenuRef}
            className={cn(
              isOpenCategories
                ? "top-[calc(100%+0.75rem)] opacity-100 pointer-events-auto scale-100"
                : "top-[calc(100%+0.25rem)] opacity-0 pointer-events-none scale-95",
              "absolute start-0 z-50 w-[min(46rem,calc(100vw-2.5rem))] max-w-[calc(100vw-2.5rem)] max-h-[min(32rem,75vh)] origin-top overflow-y-auto rounded-2xl border border-zinc-200 bg-zinc-100 p-4 text-zinc-900 shadow-md transition-all duration-200 dark:border-zinc-700/50 dark:bg-zinc-800 dark:text-zinc-100 sm:p-5",
            )}
            id="categories-dropdown"
          >
            <CategoriesMenu
              enabled
              onNavigate={() => setIsOpenCategories(false)}
            />
          </Dropdown>
        </li>
        {(user?.role === "OWNER" || user?.role === "ADMIN") && (
          <li>
            <BaseLink
              href="/dashboard"
              aria-current={pathname.startsWith("/dashboard") ? "page" : undefined}
              className={navLinkClass(pathname.startsWith("/dashboard"))}
            >
              {t("Dashboard")}
            </BaseLink>
          </li>
        )}
        <li>
          <BaseLink
            href="/contact"
            aria-current={pathname.startsWith("/contact") ? "page" : undefined}
            className={navLinkClass(pathname.startsWith("/contact"))}
          >
            {t("Contact Us")}
          </BaseLink>
        </li>
      </ul>

      <div className="mx-2 min-w-[11rem] flex-1 lg:max-w-md xl:mx-3">
        <HeaderSearch />
      </div>

      <div className="ms-auto flex h-full min-w-0 items-center gap-1">
        {showAccount ? (
          <>
            <BaseLink
              href={notificationsHref}
              aria-label={t("myNotifications")}
              aria-current={
                pathname.startsWith("/my-notifications") ? "page" : undefined
              }
              className={cn(
                iconActionClass,
                pathname.startsWith("/my-notifications") &&
                  "bg-white text-zinc-950 dark:bg-zinc-900/70 dark:text-white",
              )}
            >
              <Bell className="size-5" aria-hidden />
              {unreadCount > 0 ? (
                <span className="absolute end-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-zinc-900 text-[10px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              ) : null}
            </BaseLink>
          </>
        ) : null}

        {showAccount ? (
          <div className="relative">
            <Button
              type="button"
              ref={profileButtonRef}
              className="flex h-10 items-center justify-center gap-2 rounded-xl px-1.5 shadow-none hover:bg-zinc-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:hover:bg-zinc-700/70"
              onClick={() => {
                setIsOpenProfile((prev) => !prev);
                setIsOpenCategories(false);
              }}
              aria-haspopup="true"
              aria-expanded={isOpenProfile}
              aria-controls="profile-menu-dropdown"
            >
              <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-zinc-200 font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-700 dark:text-zinc-100">
                {renderAvatar() ? (
                  renderAvatar()
                ) : firstName ? (
                  <span>{firstName[0].toUpperCase()}</span>
                ) : (
                  <UserRound className="size-4" aria-hidden />
                )}
              </div>
              <span className="hidden max-w-[6.25rem] truncate text-sm font-medium text-zinc-900 dark:text-zinc-100 xl:inline-block">
                {firstName ? firstName : t("myAccount")}
              </span>
              <ChevronDown
                className={cn(
                  "size-4 text-zinc-500 transition-transform duration-200 dark:text-zinc-400",
                  isOpenProfile && "rotate-180",
                )}
                aria-hidden
              />
            </Button>
            <Dropdown
              ref={profileMenuRef}
              className={cn(
                isOpenProfile
                  ? "top-[calc(100%+0.75rem)] opacity-100 pointer-events-auto scale-100"
                  : "top-[calc(100%+0.25rem)] opacity-0 pointer-events-none scale-95",
                "absolute end-0 z-50 flex w-[min(18.5rem,calc(100vw-1.5rem))] flex-col gap-1 rounded-2xl border border-zinc-200 bg-zinc-100 p-3 text-zinc-900 shadow-md transition-all duration-200 dark:border-zinc-700/50 dark:bg-zinc-800 dark:text-zinc-100",
              )}
              id="profile-menu-dropdown"
            >
              <div className="mb-1 flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 text-zinc-900 dark:border-zinc-700/50 dark:bg-zinc-900 dark:text-zinc-100">
                <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-zinc-200 font-bold dark:border-zinc-700 dark:bg-zinc-700">
                  {renderAvatar() ? (
                    renderAvatar()
                  ) : firstName ? (
                    <span>{firstName[0]?.toUpperCase()}</span>
                  ) : (
                    <span>{t("user").charAt(0)}</span>
                  )}
                </div>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {firstName
                      ? `${firstName}${lastName ? ` ${lastName}` : ""}`
                      : t("user")}
                  </span>
                  <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {email ? email : username ? "@" + username : t("user")}
                  </span>
                </div>
              </div>
              <AccountSwitcher
                onCloseParent={() => setIsOpenProfile(false)}
              />
              {profileMenuItems.map((item) => {
                if (item.href === "/my-stores" && !features.stores) {
                  return null;
                }

                const Icon = item.icon;
                const premium = item.titleKey === "premium";
                return (
                  <BaseLink
                    key={item.titleKey}
                    href={item.href}
                    className={cn(
                      "flex h-11 w-full items-center justify-start gap-2.5 rounded-xl px-3 text-sm",
                      premium
                        ? "border border-amber-700/30 bg-amber-50 text-amber-950 hover:bg-amber-100 dark:border-amber-200/30 dark:bg-amber-950/50 dark:text-amber-50 dark:hover:bg-amber-900/60"
                        : "text-zinc-900 hover:bg-zinc-200/80 dark:text-zinc-100 dark:hover:bg-zinc-700/70",
                    )}
                    onClick={() => setIsOpenProfile(false)}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        premium
                          ? "text-amber-700"
                          : "text-zinc-500 dark:text-zinc-400",
                      )}
                      aria-hidden
                    />
                    <span>{t(item.titleKey)}</span>
                  </BaseLink>
                );
              })}
              <hr className="my-1 border-zinc-200 dark:border-zinc-700/50" />
              <BaseButton
                type="button"
                variant="default"
                className="h-11 w-full justify-start rounded-xl shadow-none"
                onClick={() => {
                  void apiRequest("/api/log-out", { method: "POST", body: {} })
                    .catch(() => undefined)
                    .finally(() => {
                      clearAllStores();
                      setIsOpenProfile(false);
                      router.push("/");
                      window.location.reload();
                    });
                }}
              >
                <LogOut className="size-4" aria-hidden />
                <span>{t("logout")}</span>
              </BaseButton>
            </Dropdown>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            {authButtons.map((btn) => {
              const MobileIcon = btn.mobileIcon;
              const active = pathname.startsWith(btn.href);
              return (
                <BaseLink
                  key={btn.href}
                  href={btn.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400",
                    btn.href === "/registration"
                      ? "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                      : navLinkClass(active),
                  )}
                >
                  <MobileIcon className="size-4 sm:hidden" aria-hidden />
                  <span className="hidden sm:inline">{t(btn.titleKey)}</span>
                </BaseLink>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
