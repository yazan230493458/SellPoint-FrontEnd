"use client";

import { useMemo, useState, type MouseEvent } from "react";
import { ChevronDown } from "lucide-react";
import { usePathname } from "@/i18n/navigation";
import BaseButton from "./BaseButton";
import BaseLink from "./BaseLink";
import {
  isAccountHrefActive,
  type AccountMenuGroup,
  type AccountMenuLink,
} from "@/lib/account-menu";

type AccountMenuGroupsProps = {
  groups: AccountMenuGroup[];
  trailing?: AccountMenuLink[];
  label: (key: string, values?: Record<string, string>) => string;
  onNavigate?: () => void;
  onSettingsClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  compact?: boolean;
};

const AccountMenuGroups = ({
  groups,
  trailing = [],
  label,
  onNavigate,
  onSettingsClick,
  compact = false,
}: AccountMenuGroupsProps) => {
  const pathname = usePathname();
  const activeGroupId = useMemo(
    () =>
      groups.find((group) =>
        group.items.some((item) => isAccountHrefActive(pathname, item.href)),
      )?.id ?? null,
    [groups, pathname],
  );
  const [openGroupId, setOpenGroupId] = useState<string | null>(activeGroupId);

  const linkClass = (active: boolean) =>
    `flex w-full items-center gap-2.5 px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
      compact ? "min-h-10" : "h-11"
    } ${
      active
        ? "bg-violet-600 text-white"
        : "text-ink hover:bg-raised/80 dark:text-ink dark:hover:bg-raised/70"
    }`;

  return (
    <div className="flex flex-col gap-1">
      {groups.map((group) => {
        const open = openGroupId === group.id;
        const groupActive = group.items.some((item) =>
          isAccountHrefActive(pathname, item.href),
        );
        const Icon = group.icon;
        const panelId = `account-menu-${group.id}`;

        return (
          <div key={group.id} className="border border-line/70">
            <BaseButton
              type="button"
              variant="ghost"
              aria-expanded={open}
              aria-controls={panelId}
              className={`flex h-11 w-full items-center justify-between gap-2 px-3 text-sm shadow-none ${
                groupActive ? "bg-violet-600/15 text-ink" : "text-ink"
              }`}
              onClick={() =>
                setOpenGroupId((current) => (current === group.id ? null : group.id))
              }
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon className="size-4 shrink-0 text-subtle" aria-hidden />
                <span className="truncate">{label(group.titleKey)}</span>
              </span>
              <ChevronDown
                className={`size-4 shrink-0 text-subtle transition-transform duration-200 ${
                  open ? "rotate-180" : ""
                }`}
                aria-hidden
              />
            </BaseButton>
            <div
              id={panelId}
              className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="flex flex-col gap-0.5 px-1 pb-1">
                  {group.items.map((item) => {
                    const ItemIcon = item.icon;
                    const active = isAccountHrefActive(pathname, item.href);
                    return (
                      <BaseLink
                        key={item.titleKey}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        tabIndex={open ? 0 : -1}
                        className={linkClass(active)}
                        onClick={onNavigate}
                      >
                        <ItemIcon
                          className={`size-4 shrink-0 ${active ? "text-white" : "text-subtle"}`}
                          aria-hidden
                        />
                        <span className="truncate">{label(item.titleKey)}</span>
                      </BaseLink>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {trailing.map((item) => {
        const Icon = item.icon;
        const active = isAccountHrefActive(pathname, item.href);
        return (
          <BaseLink
            key={item.titleKey}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={linkClass(active)}
            onClick={(event) => {
              if (item.href === "/settings") onSettingsClick?.(event);
              onNavigate?.();
            }}
          >
            <Icon
              className={`size-4 shrink-0 ${active ? "text-white" : "text-subtle"}`}
              aria-hidden
            />
            <span>{label(item.titleKey)}</span>
          </BaseLink>
        );
      })}
    </div>
  );
};

export default AccountMenuGroups;
