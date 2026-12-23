"use client";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import BaseButton from "./BaseButton";
import Button from "./Button";
import { cn } from "cn";
import { useTranslations } from "next-intl";
import Dropdown from "../ui/Dropdown";
import { createBorder } from "@/lib/border";
import { apiRequest } from "@/lib/api";
import { useUserStore } from "@/store/user.store";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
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
  ShoppingBag,
  Store,
  ClipboardList,
  MoreHorizontal,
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
 { href: "/requests/create", titleKey: "createRequest" },
];

export const getProfileMenuItems = (username: string, role?: string | null) => [
  { href: `/profile/${username}`, icon: UserRound, titleKey: "profile" },
  { href: "/my-stores", icon: List, titleKey: "myStores" },
  { href: "/my-ads", icon: List, titleKey: "myAds" },
 { href: "/my-requests", icon: List, titleKey: "myRequests" },
 { href: "/my-request-offers", icon: List, titleKey: "myRequestOffers" },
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
    "inline-flex h-10 items-center whitespace-nowrap px-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
    active
      ? "bg-violet-600 text-white"
      : "text-ink-secondary hover:bg-violet-500/15 hover:text-ink",
  );

const iconActionClass =
  "relative inline-flex size-10 items-center justify-center text-ink-secondary transition-colors hover:bg-raised/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-ink-secondary dark:hover:bg-raised/70";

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
  const searchParams = useSearchParams();
  const searchType = searchParams.get("type");
  const { user, isAuthenticated } = useUserStore();
  const hydrated = useHydrated();
  const showAccount = hydrated && isAuthenticated;
  const unreadCount = useNotificationStore((state) =>
    hydrated ? state.getUnreadCount() : 0,
  );

  const categoriesButtonRef = useRef<HTMLButtonElement | null>(null);
  const categoriesMenuRef = useRef<HTMLDivElement | null>(null);
  const profileButtonRef = useRef<HTMLButtonElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const leftNavRef = useRef<HTMLUListElement | null>(null);
  const searchSlotRef = useRef<HTMLDivElement | null>(null);
  const actionsRef = useRef<HTMLDivElement | null>(null);
  const triggerMeasureRef = useRef<HTMLDivElement | null>(null);
  const authMeasureRef = useRef<HTMLDivElement | null>(null);
  const compactAuthMeasureRef = useRef<HTMLDivElement | null>(null);
  const marketplaceRef = useRef<HTMLLIElement | null>(null);
  const marketplaceButtonRef = useRef<HTMLButtonElement | null>(null);
  const marketplaceMenuRef = useRef<HTMLDivElement | null>(null);
  const linksMeasureRef = useRef<HTMLDivElement | null>(null);

  const [isOpenCategories, setIsOpenCategories] = useState(false);
  const [isOpenProfile, setIsOpenProfile] = useState(false);
  const [isOpenMarketplace, setIsOpenMarketplace] = useState(false);
  const [marketplaceCollapsed, setMarketplaceCollapsed] = useState(false);
  const [authCompact, setAuthCompact] = useState(false);
  const [searchTight, setSearchTight] = useState(false);
  const [marketplaceMenuBox, setMarketplaceMenuBox] = useState({ top: 0, left: 0, width: 0 });
  const pendingMarketplaceFocus = useRef<"first" | "last" | null>(null);
  const [menuBox, setMenuBox] = useState({ top: 0, left: 0, width: 0 });
  const pendingCategoryFocus = useRef<"first" | "last" | null>(null);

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

      if (
        isOpenMarketplace &&
        marketplaceButtonRef.current &&
        marketplaceMenuRef.current &&
        !marketplaceButtonRef.current.contains(target as Node) &&
        !marketplaceMenuRef.current.contains(target as Node)
      ) {
        setIsOpenMarketplace(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (isOpenCategories) {
        setIsOpenCategories(false);
        categoriesButtonRef.current?.focus();
      }
      if (isOpenMarketplace) {
        setIsOpenMarketplace(false);
        marketplaceButtonRef.current?.focus();
      }
      setIsOpenProfile(false);
    };

    window.addEventListener("click", handleClickOutSide, true);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("click", handleClickOutSide, true);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpenCategories, isOpenMarketplace, isOpenProfile]);

  useLayoutEffect(() => {
    if (!isOpenCategories) return;

    const placeMenu = () => {
      const button = categoriesButtonRef.current;
      if (!button) return;
      const rect = button.getBoundingClientRect();
      const header = button.closest("header");
      const headerBottom = header?.getBoundingClientRect().bottom ?? rect.bottom;
      const margin = 12;
      const width = Math.min(52 * 16, Math.max(280, window.innerWidth - margin * 2));
      const rtl = document.documentElement.dir === "rtl";
      const preferred = rtl ? rect.right - width : rect.left;
      const left = Math.min(
        Math.max(margin, preferred),
        window.innerWidth - margin - width,
      );
      setMenuBox({ top: headerBottom + 10, left, width });
    };

    placeMenu();
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => {
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("scroll", placeMenu, true);
    };
  }, [isOpenCategories]);

  const focusCategoryLink = (direction: "first" | "last" | "next" | "prev") => {
    const links = categoriesMenuRef.current
      ? Array.from(
          categoriesMenuRef.current.querySelectorAll<HTMLElement>("a[href]"),
        )
      : [];
    if (links.length === 0) return;
    const active = document.activeElement;
    const index = links.findIndex((link) => link === active);
    if (direction === "first") links[0]?.focus();
    else if (direction === "last") links[links.length - 1]?.focus();
    else if (direction === "next")
      links[index < 0 ? 0 : (index + 1) % links.length]?.focus();
    else links[index <= 0 ? links.length - 1 : index - 1]?.focus();
  };

  useEffect(() => {
    if (!isOpenCategories || !pendingCategoryFocus.current) return;
    const direction = pendingCategoryFocus.current;
    pendingCategoryFocus.current = null;
    const frame = window.requestAnimationFrame(() => {
      focusCategoryLink(direction);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpenCategories, menuBox.width]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const measure = () => {
      const list = leftNavRef.current;
      const marketplace = marketplaceRef.current;
      const links = linksMeasureRef.current;
      const search = searchSlotRef.current;
      const actions = actionsRef.current;
      const triggerMeasure = triggerMeasureRef.current;
      if (!list || !links || !search || !actions || !triggerMeasure || nav.clientWidth === 0) return;
      if (marketplaceCollapsed && !marketplace) return;

      const rootSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const searchMin = 11 * rootSize;
      const searchStyle = getComputedStyle(search);
      const searchMargins =
        (Number.parseFloat(searchStyle.marginInlineStart) || 0) +
        (Number.parseFloat(searchStyle.marginInlineEnd) || 0);
      const triggerWidth = marketplaceCollapsed
        ? marketplace?.offsetWidth ?? triggerMeasure.offsetWidth
        : triggerMeasure.offsetWidth;
      const currentMarketWidth = marketplaceCollapsed
        ? triggerWidth
        : links.scrollWidth;
      const baseListWidth = Math.max(0, list.scrollWidth - currentMarketWidth);
      const expandedListWidth = baseListWidth + links.scrollWidth;
      const collapsedListWidth = baseListWidth + triggerWidth;
      const fullActionsWidth = showAccount
        ? Math.max(actions.offsetWidth, actions.scrollWidth)
        : Math.max(
            authMeasureRef.current?.scrollWidth ?? 0,
            authCompact ? 0 : actions.scrollWidth,
          );
      const compactActionsWidth = showAccount
        ? fullActionsWidth
        : Math.max(compactAuthMeasureRef.current?.scrollWidth ?? 0, 1);
      const searchFloor = searchMin + searchMargins;
      const expandedNeed = Math.ceil(expandedListWidth + searchFloor + fullActionsWidth);
      const collapsedFullNeed = Math.ceil(collapsedListWidth + searchFloor + fullActionsWidth);
      const overflow = nav.scrollWidth - nav.clientWidth > 1;
      const width = nav.clientWidth;
      const shouldCollapse = marketplaceCollapsed
        ? overflow || expandedNeed + 16 > width
        : overflow || expandedNeed > width;
      const shouldCompactAuth = showAccount
        ? false
        : authCompact
          ? shouldCollapse && collapsedFullNeed + 16 > width
          : shouldCollapse && collapsedFullNeed > width;
      const actionsNeed = shouldCompactAuth ? compactActionsWidth : fullActionsWidth;
      const tightNeed = Math.ceil(collapsedListWidth + searchFloor + actionsNeed);
      const layoutSettled =
        marketplaceCollapsed === shouldCollapse && authCompact === shouldCompactAuth;
      const shouldTightenSearch =
        shouldCollapse && (tightNeed > width || (layoutSettled && overflow && !searchTight));

      setMarketplaceCollapsed((current) =>
        current === shouldCollapse ? current : shouldCollapse,
      );
      setAuthCompact((current) => (current === shouldCompactAuth ? current : shouldCompactAuth));
      setSearchTight((current) =>
        current === shouldTightenSearch ? current : shouldTightenSearch,
      );
      if (!shouldCollapse) {
        setIsOpenMarketplace((open) => (open ? false : open));
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    if (leftNavRef.current) observer.observe(leftNavRef.current);
    if (linksMeasureRef.current) observer.observe(linksMeasureRef.current);
    if (actionsRef.current) observer.observe(actionsRef.current);
    if (triggerMeasureRef.current) observer.observe(triggerMeasureRef.current);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [
    authCompact,
    isAuthenticated,
    marketplaceCollapsed,
    pathname,
    searchTight,
    searchType,
    showAccount,
    t,
    user?.role,
  ]);

  useLayoutEffect(() => {
    if (!isOpenMarketplace) return;

    const placeMenu = () => {
      const button = marketplaceButtonRef.current;
      if (!button) return;
      const rect = button.getBoundingClientRect();
      const header = button.closest("header");
      const headerBottom = header?.getBoundingClientRect().bottom ?? rect.bottom;
      const margin = 12;
      const width = Math.min(18 * 16, Math.max(220, window.innerWidth - margin * 2));
      const rtl = document.documentElement.dir === "rtl";
      const preferred = rtl ? rect.right - width : rect.left;
      const left = Math.min(
        Math.max(margin, preferred),
        window.innerWidth - margin - width,
      );
      setMarketplaceMenuBox({ top: headerBottom + 10, left, width });
    };

    placeMenu();
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => {
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("scroll", placeMenu, true);
    };
  }, [isOpenMarketplace]);

  const focusMarketplaceLink = (direction: "first" | "last" | "next" | "prev") => {
    const links = marketplaceMenuRef.current
      ? Array.from(marketplaceMenuRef.current.querySelectorAll<HTMLElement>("a[href]"))
      : [];
    if (links.length === 0) return;
    const active = document.activeElement;
    const index = links.findIndex((link) => link === active);
    if (direction === "first") links[0]?.focus();
    else if (direction === "last") links[links.length - 1]?.focus();
    else if (direction === "next")
      links[index < 0 ? 0 : (index + 1) % links.length]?.focus();
    else links[index <= 0 ? links.length - 1 : index - 1]?.focus();
  };

  useEffect(() => {
    if (!isOpenMarketplace || !pendingMarketplaceFocus.current) return;
    const direction = pendingMarketplaceFocus.current;
    let frame = 0;
    let attempts = 0;
    const tryFocus = () => {
      const links = marketplaceMenuRef.current?.querySelectorAll("a[href]");
      if (!links || links.length === 0) {
        if (attempts++ > 20) return;
        frame = window.requestAnimationFrame(tryFocus);
        return;
      }
      pendingMarketplaceFocus.current = null;
      focusMarketplaceLink(direction);
    };
    frame = window.requestAnimationFrame(tryFocus);
    return () => window.cancelAnimationFrame(frame);
  }, [isOpenMarketplace, marketplaceMenuBox.width]);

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
  const classifiedAdsActive =
    pathname.startsWith("/search/ad") ||
    (pathname === "/search" && searchType === "ads");
  const storesActive =
    pathname.startsWith("/search/store") ||
    (pathname === "/search" && searchType === "stores");
  const requestsActive = pathname.startsWith("/requests");
  const marketplaceActive = classifiedAdsActive || storesActive || requestsActive;
  const marketplaceLinks = [
    {
      href: "/search?type=ads",
      label: t("classifiedAds"),
      active: classifiedAdsActive,
      icon: ShoppingBag,
    },
    {
      href: "/search?type=stores",
      label: t("stores"),
      active: storesActive,
      icon: Store,
    },
    {
      href: "/requests",
      label: t("browseRequests"),
      active: requestsActive,
      icon: ClipboardList,
    },
  ];
  return (
    <nav
      ref={navRef}
      aria-label={t("primaryNav")}
      className="relative flex h-full min-w-0 flex-1 items-center text-ink"
    >
      <div
        ref={linksMeasureRef}
        aria-hidden
        className="pointer-events-none invisible absolute flex items-center gap-0.5 lg:gap-1"
      >
        {marketplaceLinks.map((item) => (
          <span key={item.href} className={navLinkClass(false)}>
            {item.label}
          </span>
        ))}
      </div>
      <div
        ref={triggerMeasureRef}
        aria-hidden
        className="pointer-events-none invisible absolute inline-flex h-10 items-center gap-1.5 px-2.5"
      >
        <MoreHorizontal className="size-4" />
        <ChevronDown className="size-4" />
      </div>
      {!showAccount ? (
        <>
          <div
            ref={authMeasureRef}
            aria-hidden
            className="pointer-events-none invisible absolute flex items-center gap-1.5"
          >
            {authButtons.map((btn) => (
              <span
                key={btn.href}
                className="inline-flex h-10 items-center px-3 text-sm font-medium"
              >
                {t(btn.titleKey)}
              </span>
            ))}
          </div>
          <div
            ref={compactAuthMeasureRef}
            aria-hidden
            className="pointer-events-none invisible absolute flex items-center gap-1.5"
          >
            <span className="inline-flex size-10" />
            <span className="inline-flex size-10" />
          </div>
        </>
      ) : null}
      <ul
        ref={leftNavRef}
        className="relative flex h-full shrink-0 items-center gap-0.5 pe-1 lg:gap-1 lg:pe-2"
      >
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
          <BaseButton
            ref={categoriesButtonRef}
            type="button"
            variant="ghost"
            onClick={() => {
              setIsOpenCategories((prev) => !prev);
              setIsOpenProfile(false);
              setIsOpenMarketplace(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                pendingCategoryFocus.current =
                  event.key === "ArrowUp" ? "last" : "first";
                setIsOpenCategories(true);
                setIsOpenProfile(false);
              }
            }}
            className={cn(
              navLinkClass(isOpenCategories),
              "h-10 min-h-10 gap-1.5 px-2.5 shadow-none",
            )}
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
          </BaseButton>
        </li>
        {(user?.role === "OWNER" || user?.role === "ADMIN") && (
          <li>
            <BaseLink
              href="/dashboard"
              aria-current={
                pathname.startsWith("/dashboard") ? "page" : undefined
              }
              className={navLinkClass(pathname.startsWith("/dashboard"))}
            >
              {t("Dashboard")}
            </BaseLink>
          </li>
        )}
        {marketplaceCollapsed ? (
          <li ref={marketplaceRef} className="relative">
            <BaseButton
              ref={marketplaceButtonRef}
              type="button"
              variant="ghost"
              onClick={() => {
                setIsOpenMarketplace((prev) => !prev);
                setIsOpenCategories(false);
                setIsOpenProfile(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  pendingMarketplaceFocus.current =
                    event.key === "ArrowUp" ? "last" : "first";
                  setIsOpenMarketplace(true);
                  setIsOpenCategories(false);
                  setIsOpenProfile(false);
                }
              }}
              className={cn(
                navLinkClass(marketplaceActive || isOpenMarketplace),
                "h-10 min-h-10 gap-1.5 px-2.5 shadow-none",
              )}
              aria-haspopup="menu"
              aria-expanded={isOpenMarketplace}
              aria-controls="marketplace-nav-dropdown"
              aria-label={`${t("classifiedAds")}, ${t("stores")}, ${t("browseRequests")}`}
            >
              <MoreHorizontal className="size-4" aria-hidden />
              <ChevronDown
                className={cn(
                  "size-4 transition-transform duration-200",
                  isOpenMarketplace && "rotate-180",
                )}
                aria-hidden
              />
            </BaseButton>
          </li>
        ) : (
          marketplaceLinks.map((item) => (
            <li key={item.href}>
              <BaseLink
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={navLinkClass(item.active)}
              >
                {item.label}
              </BaseLink>
            </li>
          ))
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

      <div
        ref={searchSlotRef}
        className={cn(
          "mx-2 flex-1 lg:max-w-md xl:mx-3",
          searchTight ? "min-w-0" : "min-w-[11rem]",
        )}
      >
        <HeaderSearch />
      </div>

      <div ref={actionsRef} className="ms-auto flex h-full shrink-0 items-center gap-1">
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
                  "bg-violet-600/20 text-accent-fg",
              )}
            >
              <Bell className="size-5" aria-hidden />
              {unreadCount > 0 ? (
                <span className="absolute end-1.5 top-1.5 flex size-4 items-center justify-center bg-violet-600 text-[10px] font-semibold text-white">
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
              className="flex h-10 items-center justify-center gap-2 px-1.5 shadow-none hover:bg-raised/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:hover:bg-raised/70"
              onClick={() => {
                setIsOpenProfile((prev) => !prev);
                setIsOpenCategories(false);
                setIsOpenMarketplace(false);
              }}
              aria-haspopup="true"
              aria-expanded={isOpenProfile}
              aria-controls="profile-menu-dropdown"
            >
              <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden border border-line bg-raised font-semibold text-ink dark:border-line dark:bg-raised dark:text-ink">
                {renderAvatar() ? (
                  renderAvatar()
                ) : firstName ? (
                  <span>{firstName[0].toUpperCase()}</span>
                ) : (
                  <UserRound className="size-4" aria-hidden />
                )}
              </div>
              <span className="hidden max-w-[6.25rem] truncate text-sm font-medium text-ink xl:inline-block">
                {firstName ? firstName : t("myAccount")}
              </span>
              <ChevronDown
                className={cn(
                  "size-4 text-subtle transition-transform duration-200 dark:text-muted-ink",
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
                "absolute end-0 z-50 flex w-[min(18.5rem,calc(100vw-1.5rem))] flex-col gap-1 border border-line-accent bg-canvas p-3 text-ink shadow-[0_16px_32px_rgba(0,0,0,0.4)] transition-all duration-200",
              )}
              id="profile-menu-dropdown"
            >
              <div className="mb-1 flex items-center gap-3 border border-line bg-surface p-3 text-ink dark:border-line dark:bg-surface dark:text-ink">
                <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden border border-line bg-raised font-bold dark:border-line dark:bg-raised">
                  {renderAvatar() ? (
                    renderAvatar()
                  ) : firstName ? (
                    <span>{firstName[0]?.toUpperCase()}</span>
                  ) : (
                    <span>{t("user").charAt(0)}</span>
                  )}
                </div>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-ink">
                    {firstName
                      ? `${firstName}${lastName ? ` ${lastName}` : ""}`
                      : t("user")}
                  </span>
                  <span className="truncate text-xs text-subtle dark:text-muted-ink">
                    {email ? email : username ? "@" + username : t("user")}
                  </span>
                </div>
              </div>
              <AccountSwitcher onCloseParent={() => setIsOpenProfile(false)} />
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
                      "flex h-11 w-full items-center justify-start gap-2.5 px-3 text-sm",
                      premium
                        ? "border border-violet-400/30 bg-violet-600/20 text-accent-fg hover:bg-violet-600/30"
                        : "text-ink hover:bg-raised/80 dark:text-ink dark:hover:bg-raised/70",
                    )}
                    onClick={() => setIsOpenProfile(false)}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        premium
                          ? "text-accent-fg"
                          : "text-subtle dark:text-muted-ink",
                      )}
                      aria-hidden
                    />
                    <span>{t(item.titleKey)}</span>
                  </BaseLink>
                );
              })}
              <hr className="my-1 border-line-accent" />
              <BaseButton
                type="button"
                variant="default"
                className="h-11 w-full justify-start shadow-none"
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
                  aria-label={authCompact ? t(btn.titleKey) : undefined}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
                    authCompact && "size-10 justify-center px-0",
                    btn.href === "/registration"
                      ? "bg-violet-600 text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] transition-colors hover:bg-violet-500"
                      : navLinkClass(active),
                  )}
                >
                  <MobileIcon
                    className={cn("size-4", authCompact ? "inline" : "sm:hidden")}
                    aria-hidden
                  />
                  <span className={authCompact ? "sr-only" : "hidden sm:inline"}>
                    {t(btn.titleKey)}
                  </span>
                </BaseLink>
              );
            })}
          </div>
        )}
      </div>
      {hydrated && isOpenCategories
        ? createPortal(
            createBorder(
              <div
                ref={categoriesMenuRef}
                id="categories-dropdown"
                role="navigation"
                aria-label={t("Categories")}
                className="fixed z-[70] overflow-visible bg-canvas text-ink shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
                style={{
                  top: menuBox.top,
                  left: menuBox.left,
                  width: menuBox.width || undefined,
                  visibility: menuBox.width ? "visible" : "hidden",
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    focusCategoryLink("next");
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    focusCategoryLink("prev");
                  } else if (event.key === "Home") {
                    event.preventDefault();
                    focusCategoryLink("first");
                  } else if (event.key === "End") {
                    event.preventDefault();
                    focusCategoryLink("last");
                  }
                }}
              >
                <div className="max-h-[min(36rem,calc(100dvh-7.5rem))] overflow-y-auto overflow-x-hidden p-4 sm:p-5">
                  <CategoriesMenu
                    enabled
                    onNavigate={() => setIsOpenCategories(false)}
                  />
                </div>
              </div>,
            ),
            document.body,
          )
        : null}
      {hydrated && isOpenMarketplace && marketplaceCollapsed
        ? createPortal(
            createBorder(
              <div
                ref={marketplaceMenuRef}
                id="marketplace-nav-dropdown"
                role="menu"
                aria-label={`${t("classifiedAds")}, ${t("stores")}, ${t("browseRequests")}`}
                className="fixed z-[70] overflow-visible border border-line-accent bg-canvas p-1.5 text-ink shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
                style={{
                  top: marketplaceMenuBox.top,
                  left: marketplaceMenuBox.left,
                  width: marketplaceMenuBox.width || undefined,
                  visibility: marketplaceMenuBox.width ? "visible" : "hidden",
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    focusMarketplaceLink("next");
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    focusMarketplaceLink("prev");
                  } else if (event.key === "Home") {
                    event.preventDefault();
                    focusMarketplaceLink("first");
                  } else if (event.key === "End") {
                    event.preventDefault();
                    focusMarketplaceLink("last");
                  }
                }}
              >
                {marketplaceLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <BaseLink
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      aria-current={item.active ? "page" : undefined}
                      className={cn(
                        "flex h-11 w-full items-center gap-2.5 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
                        item.active
                          ? "bg-violet-600 text-white"
                          : "text-ink-secondary hover:bg-violet-500/15 hover:text-ink",
                      )}
                      onClick={() => setIsOpenMarketplace(false)}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden />
                      <span>{item.label}</span>
                    </BaseLink>
                  );
                })}
              </div>,
            ),
            document.body,
          )
        : null}
    </nav>
  );
};

export default Navbar;
