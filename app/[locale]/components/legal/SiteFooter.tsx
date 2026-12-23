"use client";

import { Cookie } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import BaseLink from "@/app/[locale]/components/ui/BaseLink";
import Slogan from "@/app/[locale]/components/ui/Slogan";
import LanguageSwitcher from "@/app/[locale]/components/ui/LanguageSwitcher";
import { features } from "@/app/[locale]/features";
import { usePathname } from "@/i18n/navigation";
import { useAsideStore } from "@/store/aside.store";
import { openCookieSettings } from "@/lib/cookie-consent";
import { createBorder } from "@/lib/border";

type FooterLink = {
  href: string;
  label: string;
};

type LayoutFrame = {
  start: number;
  end: number;
  mode: "header" | "dashboard";
};

const linkClass =
  "inline-flex min-h-10 items-center text-sm leading-6 text-muted-ink transition-colors duration-150 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400";

const headerInnerClass = "w-full px-3 sm:px-4";
const dashboardInnerClass =
  "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

const FooterColumn = ({
  title,
  links,
}: {
  title: string;
  links: FooterLink[];
}) => (
  <nav aria-label={title} className="min-w-0">
    <h2 className="text-xs font-semibold tracking-[0.14em] text-ink uppercase">
      {title}
    </h2>
    <ul className="mt-4 flex flex-col">
      {links.map((link) => (
        <li key={`${link.href}-${link.label}`}>
          <BaseLink href={link.href} className={linkClass}>
            {link.label}
          </BaseLink>
        </li>
      ))}
    </ul>
  </nav>
);

const isDockedLayoutAside = (node: HTMLElement, dashboard: boolean) => {
  const style = getComputedStyle(node);
  if (style.position !== "fixed" || style.display === "none") return false;

  const docked = dashboard
    ? window.matchMedia("(min-width: 1024px)").matches
    : window.matchMedia("(min-width: 768px)").matches;
  if (!docked) return false;

  const rect = node.getBoundingClientRect();
  const viewport = document.documentElement.clientWidth;
  const rtl = getComputedStyle(document.documentElement).direction === "rtl";
  const onStartEdge = rtl ? rect.right >= viewport - 28 : rect.left <= 28;

  return rect.width > 40 && rect.height > 40 && onStartEdge;
};

const readLayoutFrame = (
  dashboard: boolean,
  footer: HTMLElement | null,
): LayoutFrame => {
  const rtl = getComputedStyle(document.documentElement).direction === "rtl";
  const viewport = document.documentElement.clientWidth;
  const footerRect = footer?.getBoundingClientRect();
  const originStart = footerRect
    ? rtl
      ? footerRect.right
      : footerRect.left
    : rtl
      ? viewport
      : 0;
  const originEnd = footerRect
    ? rtl
      ? footerRect.left
      : footerRect.right
    : rtl
      ? 0
      : viewport;
  const header = [...document.querySelectorAll("header")].find(
    (node) => getComputedStyle(node).position === "fixed",
  );

  if (header) {
    const rect = header.getBoundingClientRect();
    const headerStart = rtl ? rect.right : rect.left;
    const headerEnd = rtl ? rect.left : rect.right;
    return {
      mode: "header",
      start: Math.max(0, Math.round(rtl ? originStart - headerStart : headerStart - originStart)),
      end: Math.max(0, Math.round(rtl ? headerEnd - originEnd : originEnd - headerEnd)),
    };
  }

  const aside = [...document.querySelectorAll("aside")].find((node) =>
    isDockedLayoutAside(node, true),
  );
  const rect = aside?.getBoundingClientRect();

  return {
    mode: "dashboard",
    start: rect
      ? Math.max(0, Math.round(rtl ? originStart - rect.left : rect.right - originStart))
      : 0,
    end: 0,
  };
};

const SiteFooter = () => {
  const t = useTranslations("SiteFooter");
  const pathname = usePathname();
  const asideOpen = useAsideStore((state) => state.isOpen);
  const year = new Date().getFullYear();
  const dashboardRoute = pathname.startsWith("/stores/");
  const [frame, setFrame] = useState<LayoutFrame | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    let animationFrame = 0;

    const update = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(() => {
        const next = readLayoutFrame(dashboardRoute, footerRef.current);
        setFrame((current) =>
          current &&
          current.start === next.start &&
          current.end === next.end &&
          current.mode === next.mode
            ? current
            : next,
        );
      });
    };

    update();

    const resizeObserver = new ResizeObserver(update);
    const observeLayout = () => {
      document.querySelectorAll("header, aside").forEach((node) => {
        resizeObserver.observe(node);
      });
      if (footerRef.current) resizeObserver.observe(footerRef.current);
    };

    observeLayout();

    const mutationObserver = new MutationObserver(() => {
      observeLayout();
      update();
    });
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [dashboardRoute, pathname]);

  const mode = frame?.mode ?? (dashboardRoute ? "dashboard" : "header");
  const innerClass = mode === "dashboard" ? dashboardInnerClass : headerInnerClass;
  const fallbackInset = frame
    ? ""
    : dashboardRoute
      ? "lg:ps-72"
      : pathname === "/"
        ? `${asideOpen ? "md:ps-74" : "md:ps-30"} md:pe-3`
        : "px-3 md:px-5";

  const exploreLinks: FooterLink[] = [
    { href: "/search", label: t("browseAds") },
    ...(features.stores
      ? [{ href: "/search", label: t("exploreStores") }]
      : []),
    { href: "/", label: t("categories") },
    { href: "/search", label: t("search") },
  ];

  const platformLinks: FooterLink[] = [
    { href: "/plans", label: t("plans") },
    { href: "/contact", label: t("contact") },
  ];

  const accountLinks: FooterLink[] = [
    { href: "/settings/account", label: t("myAccount") },
    { href: "/registration", label: t("createAccount") },
    { href: "/my-ads", label: t("myAds") },
    ...(features.stores ? [{ href: "/my-stores", label: t("myStores") }] : []),
    { href: "/plans", label: t("subscriptions") },
  ];

  const legalLinks: FooterLink[] = [
    { href: "/legal/terms", label: t("terms") },
    { href: "/legal/privacy", label: t("privacy") },
    { href: "/legal/cookies", label: t("cookies") },
    { href: "/legal/acceptable-use", label: t("acceptableUse") },
    { href: "/legal/advertising", label: t("advertising") },
    { href: "/legal/subscriptions", label: t("refunds") },
  ];

  return (
    <footer
      ref={footerRef}
      className="relative z-10 mt-auto overflow-visible bg-transparent text-ink"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-16 bottom-0 overflow-hidden"
      >
        <div className="absolute start-[24%] top-4 size-48 bg-violet-500/10 blur-3xl dark:bg-violet-400/15" />
        <div className="absolute end-[18%] bottom-2 size-36 bg-violet-600/10 blur-3xl dark:bg-violet-500/10" />
      </div>
      <div
        className={`relative transition-[margin] duration-200 ${fallbackInset}`}
        style={
          frame
            ? {
                marginInlineStart: frame.start,
                marginInlineEnd: frame.end,
              }
            : undefined
        }
      >
      {createBorder(
        <div className="relative overflow-visible bg-canvas/95 text-ink dark:bg-surface/95">
          <div className={`${innerClass} py-10 sm:py-12 lg:py-14`}>
            <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[minmax(16rem,1.4fr)_repeat(4,minmax(0,1fr))] lg:gap-8">
              <div className="min-w-0 md:col-span-2 lg:col-span-1">
                <Slogan text />
                <p className="mt-4 max-w-sm text-sm leading-7 text-muted-ink">
                  {t("description")}
                </p>
              </div>

              <FooterColumn title={t("explore")} links={exploreLinks} />
              <FooterColumn title={t("platform")} links={platformLinks} />
              <FooterColumn title={t("account")} links={accountLinks} />
              <FooterColumn title={t("legal")} links={legalLinks} />
            </div>
          </div>

          <div className="border-t border-line">
            <div
              className={`${innerClass} flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between`}
            >
              <p className="text-xs leading-6 text-subtle">
                {t("copyright", { year })}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <LanguageSwitcher menuPlacement="up" menuAlign="responsive" />
                <button
                  type="button"
                  onClick={() => openCookieSettings()}
                  className="inline-flex h-10 items-center gap-2 border border-line bg-surface px-3 text-sm text-ink transition-colors hover:bg-raised dark:bg-raised dark:hover:bg-surface"
                >
                  <Cookie className="size-4" aria-hidden />
                  {t("cookieSettings")}
                </button>
              </div>
            </div>
          </div>
        </div>,
      )}
      </div>
    </footer>
  );
};

export default SiteFooter;
