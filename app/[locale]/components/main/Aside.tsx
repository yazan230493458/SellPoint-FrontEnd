"use client";
import React, { useState } from "react";
import Slogan from "../ui/Slogan";
import { useAsideStore } from "@/store/aside.store";
import {
  UserRound,
  House,
  Component,
  Store,
  ListOrdered,
  LayoutDashboard,
  Gem,
  Mail,
  ShoppingBag,
  Briefcase,
  FolderKanban,
  ChevronDown,
} from "lucide-react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import { useTranslations } from "next-intl";
import { useUserStore } from "@/store/user.store";
import { useHydrated } from "@/lib/use-hydrated";
import { usePathname, useRouter } from "@/i18n/navigation";
import { features } from "@/app/[locale]/features";
import { createBorder } from "@/lib/border";
import { circle } from "@/lib/circle";
import {
  buildAccountMenu,
  isAccountHrefActive,
} from "@/lib/account-menu";
import CategoriesSidePanel from "@/app/[locale]/components/ui/CategoriesSidePanel";

type AsideGroupId = "marketplace" | "freelance" | "account";

type AsideLink = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
};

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
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<AsideGroupId | null>(null);
  const username = user?.settings.account.username?.trim() ?? "";
  const personalHref = (section: "my-chat" | "my-notifications") => {
    if (!hydrated || !isAuthenticated) return "/log-in";
    if (!username) return "/settings/account";
    return `/${section}/${encodeURIComponent(username)}`;
  };
  const showAccountLinks = hydrated && isAuthenticated;
  const accountMenu = buildAccountMenu({
    profileHref: "/settings/account",
    chatHref: personalHref("my-chat"),
    notificationsHref: personalHref("my-notifications"),
    storesEnabled: features.stores,
    role: user?.role,
  });

  const adsActive =
    pathname.startsWith("/search/ad") ||
    (pathname === "/search" && searchType === "ads");
  const storesActive =
    pathname.startsWith("/search/store") ||
    (pathname === "/search" && searchType === "stores");
  const requestsActive = pathname.startsWith("/requests");
  const freelanceServicesActive = pathname.startsWith("/freelance/services");
  const freelanceProjectsActive = pathname.startsWith("/freelance/projects");
  const premiumActive = pathname.startsWith("/plans");
  const contactActive = pathname.startsWith("/contact");

  const accountLinks: AsideLink[] = showAccountLinks
    ? [
        ...accountMenu.groups.flatMap((group) =>
          group.items.map((item) => ({
            href: item.href,
            label: item.titleKey,
            icon: item.icon,
            active: isAccountHrefActive(pathname, item.href),
          })),
        ),
        ...accountMenu.trailing.map((item) => ({
          href: item.href,
          label: item.titleKey === "Dashboard" ? "dashboard" : item.titleKey,
          icon: item.icon,
          active: isAccountHrefActive(pathname, item.href),
        })),
      ]
    : [];

  const marketplaceLinks: AsideLink[] = [
    {
      href: "/search?type=ads",
      label: "classifiedAds",
      icon: ShoppingBag,
      active: adsActive,
    },
    {
      href: "/search?type=stores",
      label: "stores",
      icon: Store,
      active: storesActive,
    },
    {
      href: "/requests",
      label: "browseRequests",
      icon: ListOrdered,
      active: requestsActive,
    },
  ];
  const freelanceLinks: AsideLink[] = [
    {
      href: "/freelance/services",
      label: "freelanceServices",
      icon: Briefcase,
      active: freelanceServicesActive,
    },
    {
      href: "/freelance/projects",
      label: "freelanceProjects",
      icon: FolderKanban,
      active: freelanceProjectsActive,
    },
  ];
  const membershipLinks: AsideLink[] = [
    ...accountLinks,
    {
      href: "/plans",
      label: "premium",
      icon: Gem,
      active: premiumActive,
    },
    {
      href: "/contact",
      label: "Contact Us",
      icon: Mail,
      active: contactActive,
    },
    ...(isAllowed && !showAccountLinks
      ? [
          {
            href: "/dashboard",
            label: "dashboard",
            icon: LayoutDashboard,
            active: pathname.startsWith("/dashboard"),
          },
        ]
      : []),
  ];

  const itemClassName = (active: boolean) =>
    `flex h-12 w-full items-center text-ink-secondary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 md:h-15 ${
      active ? "bg-violet-600 text-white" : "hover:bg-violet-500/15 hover:text-ink"
    }`;

  const labelClassName = `${
    isOpen ? "max-w-[calc(100%-60px)] w-full opacity-100" : "w-0 opacity-0"
  } h-full overflow-hidden flex justify-center items-center whitespace-nowrap transition-all duration-300`;

  const toggleGroup = (group: AsideGroupId) => {
    openAside();
    setIsCategoriesOpen(false);
    setOpenGroup((current) => (current === group ? null : group));
  };

  const renderGroup = ({
    id,
    label,
    icon: Icon,
    links,
    active,
  }: {
    id: AsideGroupId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    links: AsideLink[];
    active: boolean;
  }) => {
    const open = openGroup === id && isOpen;
    const panelId = `aside-group-${id}`;
    return (
      <div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={label}
          onClick={() => toggleGroup(id)}
          className={itemClassName(active || open)}
        >
          <div className="flex size-11 min-w-11 items-center justify-center md:size-15 md:min-w-15">
            <Icon className="size-5" />
          </div>
          <div
            className={`${
              isOpen ? "w-full opacity-100" : "w-0 opacity-0"
            } flex h-full items-center justify-between gap-2 overflow-hidden whitespace-nowrap pe-3 transition-all duration-300`}
          >
            <span className="truncate text-sm">{label}</span>
            <ChevronDown
              className={`size-4 shrink-0 transition-transform duration-200 ${
                open ? "rotate-180" : ""
              }`}
              aria-hidden
            />
          </div>
        </button>
        <div
          id={panelId}
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden" inert={!open} aria-hidden={!open}>
            <div className="flex flex-col gap-0.5 px-1 pb-1">
              {links.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <BaseLink
                    key={`${item.href}-${item.label}`}
                    href={item.href}
                    aria-current={item.active ? "page" : undefined}
                    className={`flex min-h-10 items-center gap-2 px-3 text-sm transition-colors ${
                      item.active
                        ? "bg-violet-600 text-white"
                        : "text-ink hover:bg-violet-500/15"
                    }`}
                    onClick={(event) => {
                      if (
                        item.href === "/settings" &&
                        window.matchMedia("(min-width: 1024px)").matches
                      ) {
                        event.preventDefault();
                        router.push("/settings/general");
                      }
                    }}
                  >
                    <ItemIcon className="size-4 shrink-0" aria-hidden />
                    <span className="truncate">{t(item.label)}</span>
                  </BaseLink>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return createBorder(
    <aside
      onMouseEnter={openAside}
      onMouseLeave={() => {
        closeAside();
        setOpenGroup(null);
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
          <BaseLink
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={itemClassName(pathname === "/")}
          >
            <div className="flex size-11 min-w-11 items-center justify-center md:size-15 md:min-w-15">
              <House className="size-5" />
            </div>
            <div className={labelClassName}>{t("Home")}</div>
          </BaseLink>
          <button
            type="button"
            aria-expanded={isCategoriesOpen}
            aria-controls="aside-categories-panel"
            aria-label={t("Categories")}
            onClick={() => {
              setIsCategoriesOpen((prev) => !prev);
              setOpenGroup(null);
            }}
            className={itemClassName(isCategoriesOpen)}
          >
            <div className="flex size-11 min-w-11 items-center justify-center md:size-15 md:min-w-15">
              <Component className="size-5" />
            </div>
            <div className={labelClassName}>{t("Categories")}</div>
          </button>
          {renderGroup({
            id: "marketplace",
            label: t("marketplace"),
            icon: ShoppingBag,
            links: marketplaceLinks,
            active: adsActive || storesActive || requestsActive,
          })}
          {renderGroup({
            id: "freelance",
            label: t("freelance"),
            icon: Briefcase,
            links: freelanceLinks,
            active: freelanceServicesActive || freelanceProjectsActive,
          })}
          {renderGroup({
            id: "account",
            label: t("accountMembership"),
            icon: UserRound,
            links: membershipLinks,
            active:
              premiumActive ||
              contactActive ||
              accountLinks.some((item) => item.active) ||
              (isAllowed && pathname.startsWith("/dashboard")),
          })}
        </div>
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
