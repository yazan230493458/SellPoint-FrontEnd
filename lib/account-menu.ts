import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Briefcase,
  ClipboardList,
  LayoutGrid,
  List,
  MessagesCircle,
  Settings,
  ShoppingBag,
  Store,
  UserRound,
} from "lucide-react";

export type AccountMenuLink = {
  href: string;
  titleKey: string;
  icon: LucideIcon;
};

export type AccountMenuGroup = {
  id: string;
  titleKey: string;
  icon: LucideIcon;
  items: AccountMenuLink[];
};

type AccountMenuOptions = {
  profileHref: string;
  chatHref: string;
  notificationsHref: string;
  storesEnabled: boolean;
  role?: string | null;
};

export const buildAccountMenu = ({
  profileHref,
  chatHref,
  notificationsHref,
  storesEnabled,
  role,
}: AccountMenuOptions) => {
  const groups: AccountMenuGroup[] = [
    {
      id: "account",
      titleKey: "myAccount",
      icon: UserRound,
      items: [{ href: profileHref, titleKey: "profile", icon: UserRound }],
    },
    {
      id: "marketplace",
      titleKey: "marketplace",
      icon: ShoppingBag,
      items: [
        ...(storesEnabled
          ? [{ href: "/my-stores", titleKey: "myStores", icon: Store }]
          : []),
        { href: "/my-ads", titleKey: "myAds", icon: List },
      ],
    },
    {
      id: "requests",
      titleKey: "marketplaceRequests",
      icon: ClipboardList,
      items: [
        { href: "/my-requests", titleKey: "myRequests", icon: ClipboardList },
        { href: "/my-request-offers", titleKey: "myRequestOffers", icon: List },
      ],
    },
    {
      id: "freelance",
      titleKey: "freelanceMarketplace",
      icon: Briefcase,
      items: [
        { href: "/freelance/dashboard", titleKey: "freelanceDashboard", icon: Briefcase },
        { href: "/freelance/my-services", titleKey: "myFreelanceServices", icon: List },
        { href: "/freelance/orders", titleKey: "myFreelanceOrders", icon: List },
        { href: "/freelance/proposals", titleKey: "myProposals", icon: List },
        { href: "/freelance/my-projects", titleKey: "myFreelanceProjects", icon: List },
      ],
    },
    {
      id: "communication",
      titleKey: "communication",
      icon: MessagesCircle,
      items: [
        { href: chatHref, titleKey: "myChat", icon: MessagesCircle },
        { href: notificationsHref, titleKey: "myNotifications", icon: Bell },
      ],
    },
  ];

  const trailing: AccountMenuLink[] = [
    ...(role === "ADMIN" || role === "OWNER"
      ? [{ href: "/dashboard", titleKey: "Dashboard", icon: LayoutGrid }]
      : []),
    { href: "/settings", titleKey: "settings", icon: Settings },
  ];

  return { groups, trailing };
};

export const isAccountHrefActive = (pathname: string, href: string) => {
  const path = href.split("?")[0] ?? href;
  if (!path || path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
};
