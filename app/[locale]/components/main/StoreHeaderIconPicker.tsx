"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import Button from "../ui/Button";
import {
 STORE_HEADER_ICON_NAMES,
 resolveStoreHeaderIcon,
} from "@/lib/store-header-icons";

type StoreHeaderIconPickerProps = {
 value: string;
 onChange: (icon: string) => void;
};

export const StoreHeaderIconPicker: React.FC<StoreHeaderIconPickerProps> = ({
 value,
 onChange,
}) => {
 const t = useTranslations("StoreEditor");
 const [open, setOpen] = useState(false);
 const [query, setQuery] = useState("");
 const matches = useMemo(() => {
 const needle = query.trim().toLowerCase();
 if (!needle) return STORE_HEADER_ICON_NAMES;
 return STORE_HEADER_ICON_NAMES.filter((name) =>
 name.toLowerCase().includes(needle),
 );
 }, [query]);

 return (
 <div className="flex flex-col gap-2">
 <Button
 type="button"
 onClick={() => setOpen((current) => !current)}
 aria-expanded={open}
 aria-label={t("chooseIcon")}
 className="flex items-center gap-2 px-3 py-2 border border-line-accent bg-surface text-ink"
 >
 {React.createElement(resolveStoreHeaderIcon(value), {
 className: "w-4 h-4",
 })}
 <span className="text-xs font-semibold">{value || t("chooseIcon")}</span>
 </Button>

 {open ? (
 <div className="flex flex-col gap-2 p-2 border border-line-accent bg-surface">
 <label className="relative">
 <Search className="w-3.5 h-3.5 absolute start-2.5 top-1/2 -translate-y-1/2 text-muted-ink" />
 <input
 type="search"
 value={query}
 onChange={(event) => setQuery(event.target.value)}
 placeholder={t("searchIcons")}
 aria-label={t("searchIcons")}
 className="w-full ps-8 pe-3 py-2 text-xs border border-line-accent bg-surface text-ink outline-none"
 />
 </label>
 <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-48 overflow-y-auto">
 {matches.map((name) => {
 const selected = name === value;
 return (
 <Button
 key={name}
 type="button"
 title={name}
 aria-label={name}
 aria-pressed={selected}
 onClick={() => {
 onChange(name);
 setOpen(false);
 setQuery("");
 }}
 className={`flex flex-col items-center gap-1 p-2 border ${
 selected
 ? "border-violet-400/40 bg-violet-600 text-white"
 : "border-line bg-surface text-ink-secondary hover:border-violet-400/30 hover:text-ink"
 }`}
 >
 {React.createElement(resolveStoreHeaderIcon(name), {
 className: "w-4 h-4",
 })}
 <span className="text-[9px] leading-tight truncate w-full text-center">
 {name}
 </span>
 </Button>
 );
 })}
 </div>
 {matches.length === 0 ? (
 <p className="text-[11px] text-subtle dark:text-muted-ink px-1">
 {t("noIconsFound")}
 </p>
 ) : null}
 </div>
 ) : null}
 </div>
 );
};
