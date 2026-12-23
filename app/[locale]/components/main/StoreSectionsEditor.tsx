"use client";

import React from "react";
import {
 ArrowUp,
 ArrowDown,
 Trash2,
 Plus,
 Palette,
 AlignLeft,
 AlignCenter,
 AlignRight,
 ImageIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import ProSelect from "../ui/ProSelect";
import {
 HeaderButtonConfig,
 StoreSection,
} from "../../../../lib/store-editor.types";
import Button from "../ui/Button";
import { Letters } from "lucide-react";
import { StoreHeaderIconPicker } from "./StoreHeaderIconPicker";
import {
 HEADER_BUTTON_LABEL_MAX,
 HEADER_BUTTON_LIMIT,
 isSafeHeaderButtonHref,
} from "@/lib/store-header-buttons";
import { LTR_VALUE_INPUT_CLASS } from "@/lib/input-direction";

type StoreSectionsEditorProps = {
 sections: StoreSection[];
 onMoveSection: (index: number, direction: "up" | "down") => void;
 onToggleEnable: (id: string) => void;
 onRemoveSection: (id: string, title: string) => void;
 onButtonTextChange: (id: string, text: string) => void;
 onBgColorChange: (id: string, color: string) => void;
 onNavAlignmentChange: (
 id: string,
 alignment: "left" | "center" | "right",
 ) => void;
 onAddNavBtn: (sectionId: string, target: "center" | "right") => void;
 onRemoveNavBtn: (
 sectionId: string,
 target: "center" | "right",
 btnId: string,
 ) => void;
 onUpdateNavBtnLabel: (
 sectionId: string,
 target: "center" | "right",
 btnId: string,
 label: string,
 ) => void;
 onAddHeroBtn: (sectionId: string) => void;
 onRemoveHeroBtn: (sectionId: string, btnId: string) => void;
 onUpdateHeroBtn: (
 sectionId: string,
 btnId: string,
 field: "label" | "variant",
 val: string,
 ) => void;
 onHeroTextChange: (
 sectionId: string,
 field: "heroTitle" | "heroSubtitle",
 value: string,
 ) => void;
 onFooterTextChange: (
 sectionId: string,
 field: "footerTitle" | "footerDescription",
 value: string,
 ) => void;
 onUpdateSliderProduct: (
 sectionId: string,
 prodId: number,
 field: "title" | "price" | "image",
 value: string,
 ) => void;
 storefrontPath: string;
 onHeaderButtonsChange: (
 sectionId: string,
 buttons: HeaderButtonConfig[],
 ) => void;
};

const StoreSectionsEditor: React.FC<StoreSectionsEditorProps> = ({
 sections,
 onMoveSection,
 onToggleEnable,
 onRemoveSection,
 onButtonTextChange,
 onBgColorChange,
 onNavAlignmentChange,
 onAddNavBtn,
 onRemoveNavBtn,
 onUpdateNavBtnLabel,
 onAddHeroBtn,
 onRemoveHeroBtn,
 onUpdateHeroBtn,
 onHeroTextChange,
 onFooterTextChange,
 onUpdateSliderProduct,
 storefrontPath,
 onHeaderButtonsChange,
}) => {
 const t = useTranslations("StoreEditor");
 const sectionTypeLabel = (type: string) => {
 const key = `types.${type}` as "types.header";
 return t.has(key) ? t(key) : type;
 };
 const componentTitle = (type: string, fallback: string) => {
 const key = `components.${type}.title` as "components.header.title";
 return t.has(key) ? t(key) : fallback;
 };

 return (
 <div className="flex flex-col space-y-5">
 {sections.map((sec, index) => (
 <div
 key={sec.id}
 className={`flex flex-col p-5 border space-y-4 transition-colors duration-200 ${
 sec.enabled
 ? "bg-surface border-line-accent text-ink shadow-lg"
 : "bg-surface/50 border-line text-muted-ink dark:text-subtle opacity-60"
 }`}
 >
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-line dark:border-line pb-3">
 <div className="flex items-center gap-3 w-full sm:w-auto">
 <div className="flex flex-col gap-1">
 <Button
 type="button"
 disabled={index === 0}
 onClick={() => onMoveSection(index, "up")}
 aria-label={t("moveUp")}
 className="p-1 hover:bg-violet-500/10 disabled:opacity-30 cursor-pointer"
 >
 <ArrowUp className="w-3.5 h-3.5" />
 </Button>
 <Button
 type="button"
 disabled={index === sections.length - 1}
 onClick={() => onMoveSection(index, "down")}
 aria-label={t("moveDown")}
 className="p-1 hover:bg-violet-500/10 disabled:opacity-30 cursor-pointer"
 >
 <ArrowDown className="w-3.5 h-3.5" />
 </Button>
 </div>

 <div className="flex flex-col">
 <span className="text-sm font-bold truncate max-w-50 sm:max-w-xs">
 {componentTitle(sec.type, sec.title)}
 </span>
 <span className="text-[10px] uppercase font-semibold text-subtle dark:text-muted-ink">
 {t("sectionType", { type: sectionTypeLabel(sec.type) })}
 </span>
 </div>
 </div>

 <div className="flex items-center gap-2">
 <Button
 type="button"
 onClick={() => onToggleEnable(sec.id)}
 className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
 sec.enabled
 ? "bg-surface text-ink dark:bg-surface dark:text-ink"
 : "bg-surface text-ink-secondary dark:bg-raised dark:text-ink-secondary border-line-accent"
 }`}
 >
 {sec.enabled ? t("visible") : t("hidden")}
 </Button>

 <Button
 type="button"
 onClick={() =>
 onRemoveSection(sec.id, componentTitle(sec.type, sec.title))
 }
 aria-label={t("removeSection")}
 className="p-2 bg-surface text-ink hover:bg-raised dark:bg-raised dark:text-ink dark:hover:bg-raised border border-line-accent cursor-pointer"
 >
 <Trash2 className="w-4 h-4" />
 </Button>
 </div>
 </div>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
 <div className="flex flex-col gap-1">
 <label className="font-semibold text-subtle dark:text-muted-ink uppercase text-[10px]">
 {t("primaryButtonLabel")}
 </label>
 <input
 type="text"
 value={sec.buttonText || ""}
 onChange={(e) => onButtonTextChange(sec.id, e.target.value)}
 placeholder={t("buttonPlaceholder")}
 className="px-4 py-2.5 border border-line-accent bg-surface text-ink outline-none"
 />
 </div>

 {(sec.type === "hero" || sec.type === "footer") && (
 <div className="flex flex-col gap-1">
 <label className="font-semibold text-subtle dark:text-muted-ink uppercase text-[10px] flex items-center gap-1">
 <Palette className="w-3.5 h-3.5" /> {t("backgroundColor")}
 </label>
 <div className="flex items-center gap-2">
 <input
 type="color"
 value={sec.bgColor || "#09090b"}
 onChange={(e) => onBgColorChange(sec.id, e.target.value)}
 className="w-12 h-9 border border-line-accent bg-transparent cursor-pointer"
 />
 <input
 type="text"
 value={sec.bgColor || "#09090b"}
 onChange={(e) => onBgColorChange(sec.id, e.target.value)}
 className="px-4 py-2.5 border border-line-accent bg-surface text-ink flex-1 outline-none"
 />
 </div>
 </div>
 )}
 </div>

 {sec.type === "header" && (
 <div className="flex flex-col space-y-4 pt-2 border-t border-line dark:border-line">
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
 <span className="font-bold text-xs">
 {t("navbarAlignment")}
 </span>
 <div className="flex items-center gap-1 bg-surface p-1 border border-line-accent">
 <Button
 type="button"
 onClick={() => onNavAlignmentChange(sec.id, "left")}
 aria-label={t("alignLeft")}
 className={`p-1.5 text-xs font-bold ${
 sec.navAlignment === "left"
 ? "bg-surface shadow-sm"
 : "text-subtle"
 }`}
 >
 <AlignLeft className="w-4 h-4" />
 </Button>
 <Button
 type="button"
 onClick={() => onNavAlignmentChange(sec.id, "center")}
 aria-label={t("alignCenter")}
 className={`p-1.5 text-xs font-bold ${
 sec.navAlignment === "center" || !sec.navAlignment
 ? "bg-surface shadow-sm"
 : "text-subtle"
 }`}
 >
 <AlignCenter className="w-4 h-4" />
 </Button>
 <Button
 type="button"
 onClick={() => onNavAlignmentChange(sec.id, "right")}
 aria-label={t("alignRight")}
 className={`p-1.5 text-xs font-bold ${
 sec.navAlignment === "right"
 ? "bg-surface shadow-sm"
 : "text-subtle"
 }`}
 >
 <AlignRight className="w-4 h-4" />
 </Button>
 </div>
 </div>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 <div className="flex flex-col space-y-2 bg-surface dark:bg-raised/50 p-3 border border-line-accent">
 <div className="flex items-center justify-between">
 <span className="text-[11px] font-bold text-subtle dark:text-muted-ink">
 {t("centerNavButtons")}
 </span>
 <Button
 type="button"
 onClick={() => onAddNavBtn(sec.id, "center")}
 aria-label={t("addButton")}
 className="p-1.5 bg-raised dark:bg-raised cursor-pointer"
 >
 <Plus className="w-3.5 h-3.5" />
 </Button>
 </div>
 {(sec.navButtons || []).map((b) => (
 <div key={b.id} className="flex items-center gap-2">
 <input
 type="text"
 value={b.label}
 onChange={(e) =>
 onUpdateNavBtnLabel(
 sec.id,
 "center",
 b.id,
 e.target.value,
 )
 }
 className="px-4 py-2 text-xs border border-line-accent bg-surface flex-1 outline-none"
 />
 <Button
 type="button"
 onClick={() => onRemoveNavBtn(sec.id, "center", b.id)}
 aria-label={t("removeButton")}
 className="p-2 bg-surface cursor-pointer"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </Button>
 </div>
 ))}
 </div>

 <div className="flex flex-col space-y-2 bg-surface dark:bg-raised/50 p-3 border border-line-accent">
 <div className="flex items-center justify-between">
 <span className="text-[11px] font-bold text-subtle dark:text-muted-ink">
 {t("rightActionButtons")}
 </span>
 <Button
 type="button"
 onClick={() => onAddNavBtn(sec.id, "right")}
 aria-label={t("addButton")}
 className="p-1.5 bg-raised dark:bg-raised cursor-pointer"
 >
 <Plus className="w-3.5 h-3.5" />
 </Button>
 </div>
 {(sec.rightNavButtons || []).map((b) => (
 <div key={b.id} className="flex items-center gap-2">
 <input
 type="text"
 value={b.label}
 onChange={(e) =>
 onUpdateNavBtnLabel(
 sec.id,
 "right",
 b.id,
 e.target.value,
 )
 }
 className="px-4 py-2 text-xs border border-line-accent bg-surface flex-1 outline-none"
 />
 <Button
 type="button"
 onClick={() => onRemoveNavBtn(sec.id, "right", b.id)}
 aria-label={t("removeButton")}
 className="p-2 bg-surface cursor-pointer"
 >
 <Letters className="w-3.5 h-3.5" />
 </Button>
 <Button
 type="button"
 onClick={() => onRemoveNavBtn(sec.id, "right", b.id)}
 aria-label={t("removeButton")}
 className="p-2 bg-surface cursor-pointer"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </Button>
 </div>
 ))}
 </div>
 </div>

 <div className="flex flex-col space-y-3 bg-surface dark:bg-raised/50 p-3 border border-line-accent">
 <div className="flex items-center justify-between gap-2">
 <div className="flex flex-col">
 <span className="text-[11px] font-bold text-subtle dark:text-muted-ink">
 {t("headerButtons")}
 </span>
 <span className="text-[10px] text-subtle dark:text-muted-ink">
 {t("headerButtonsHelp")}
 </span>
 </div>
 <Button
 type="button"
 disabled={
 (sec.headerButtons || []).length >= HEADER_BUTTON_LIMIT
 }
 onClick={() => {
 const current = sec.headerButtons || [];
 if (current.length >= HEADER_BUTTON_LIMIT) return;
 onHeaderButtonsChange(sec.id, [
 ...current,
 {
 id: `hdbtn-${Date.now()}`,
 label: t("newHeaderButton"),
 icon: "Link",
 href: storefrontPath || "/contact",
 enabled: true,
 },
 ]);
 }}
 aria-label={t("addButton")}
 className="p-1.5 bg-raised dark:bg-raised cursor-pointer disabled:opacity-40"
 >
 <Plus className="w-3.5 h-3.5" />
 </Button>
 </div>

 {(sec.headerButtons || []).map(
 (button, buttonIndex, buttons) => {
 const internalPages = [
 {
 value: storefrontPath || "/contact",
 label: t("pageStoreHome"),
 },
 { value: "/contact", label: t("pageContact") },
 { value: "/search", label: t("pageSearch") },
 ];
 const matchedPage = internalPages.find(
 (page) => page.value === button.href,
 );
 const destinationMode = matchedPage ? "internal" : "custom";

 const updateButton = (
 patch: Partial<HeaderButtonConfig>,
 ) => {
 onHeaderButtonsChange(
 sec.id,
 buttons.map((item) =>
 item.id === button.id ? { ...item, ...patch } : item,
 ),
 );
 };

 const moveButton = (direction: "up" | "down") => {
 const targetIndex =
 direction === "up" ? buttonIndex - 1 : buttonIndex + 1;
 if (targetIndex < 0 || targetIndex >= buttons.length)
 return;
 const next = [...buttons];
 const [moved] = next.splice(buttonIndex, 1);
 next.splice(targetIndex, 0, moved);
 onHeaderButtonsChange(sec.id, next);
 };

 return (
 <div
 key={button.id}
 className="flex flex-col gap-2 p-3 border border-line-accent bg-surface"
 >
 <div className="flex items-center justify-between gap-2">
 <span className="text-[10px] font-bold uppercase text-subtle dark:text-muted-ink">
 {t("editHeaderButton")}
 </span>
 <div className="flex items-center gap-1">
 <Button
 type="button"
 disabled={buttonIndex === 0}
 onClick={() => moveButton("up")}
 aria-label={t("moveHeaderButtonUp")}
 className="p-1.5 bg-surface disabled:opacity-30"
 >
 <ArrowUp className="w-3.5 h-3.5" />
 </Button>
 <Button
 type="button"
 disabled={buttonIndex === buttons.length - 1}
 onClick={() => moveButton("down")}
 aria-label={t("moveHeaderButtonDown")}
 className="p-1.5 bg-surface disabled:opacity-30"
 >
 <ArrowDown className="w-3.5 h-3.5" />
 </Button>
 <Button
 type="button"
 onClick={() =>
 updateButton({ enabled: !button.enabled })
 }
 className={`px-2 py-1 text-[10px] font-semibold border ${
 button.enabled
 ? "border-violet-400/40 bg-violet-600 text-white"
 : "border-line-accent bg-surface text-ink-secondary"
 }`}
 >
 {button.enabled
 ? t("headerButtonEnabled")
 : t("headerButtonDisabled")}
 </Button>
 <Button
 type="button"
 onClick={() =>
 onHeaderButtonsChange(
 sec.id,
 buttons.filter(
 (item) => item.id !== button.id,
 ),
 )
 }
 aria-label={t("removeHeaderButton")}
 className="p-1.5 bg-surface"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </Button>
 </div>
 </div>

 <label className="flex flex-col gap-1">
 <span className="text-[10px] font-semibold text-subtle">
 {t("headerButtonText")}
 </span>
 <input
 type="text"
 value={button.label}
 maxLength={HEADER_BUTTON_LABEL_MAX}
 onChange={(event) =>
 updateButton({ label: event.target.value })
 }
 className="px-3 py-2 text-xs border border-line-accent bg-surface outline-none"
 />
 </label>

 <div className="flex flex-col gap-1">
 <span className="text-[10px] font-semibold text-subtle">
 {t("headerButtonIcon")}
 </span>
 <StoreHeaderIconPicker
 value={button.icon}
 onChange={(icon) => updateButton({ icon })}
 />
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
 <label className="flex flex-col gap-1">
 <span className="text-[10px] font-semibold text-subtle">
 {t("headerButtonDestination")}
 </span>
 <select
 value={destinationMode}
 onChange={(event) => {
 if (event.target.value === "internal") {
 updateButton({
 href: storefrontPath || "/contact",
 });
 return;
 }
 updateButton({ href: "https://" });
 }}
 className="px-3 py-2 text-xs border border-line-accent bg-surface outline-none"
 >
 <option value="internal">
 {t("destinationInternal")}
 </option>
 <option value="custom">
 {t("destinationCustom")}
 </option>
 </select>
 </label>

 {destinationMode === "internal" ? (
 <label className="flex flex-col gap-1">
 <span className="text-[10px] font-semibold text-subtle">
 {t("destinationInternal")}
 </span>
 <select
 value={matchedPage?.value || storefrontPath}
 onChange={(event) =>
 updateButton({ href: event.target.value })
 }
 className="px-3 py-2 text-xs border border-line-accent bg-surface outline-none"
 >
 {internalPages.map((page) => (
 <option key={page.value} value={page.value}>
 {page.label}
 </option>
 ))}
 </select>
 </label>
 ) : (
 <label className="flex flex-col gap-1">
 <span className="text-[10px] font-semibold text-subtle">
 {t("destinationCustom")}
 </span>
 <input
 type="url"
 dir="ltr"
 value={button.href}
 onChange={(event) =>
 updateButton({ href: event.target.value })
 }
 placeholder={t("customUrlPlaceholder")}
 className={`px-3 py-2 text-xs border bg-surface outline-none ${LTR_VALUE_INPUT_CLASS} ${
 isSafeHeaderButtonHref(button.href)
 ? "border-line-accent"
 : "border-red-400"
 }`}
 />
 </label>
 )}
 </div>
 </div>
 );
 },
 )}
 </div>
 </div>
 )}

 {sec.type === "hero" && (
 <div className="flex flex-col space-y-3 pt-2 border-t border-line dark:border-line">
 <span className="font-bold text-xs">{t("heroConfig")}</span>
 <div className="grid grid-cols-1 gap-3">
 <input
 type="text"
 value={sec.heroTitle || ""}
 onChange={(e) =>
 onHeroTextChange(sec.id, "heroTitle", e.target.value)
 }
 placeholder={t("heroTitlePlaceholder")}
 className="px-4 py-2.5 border border-line-accent bg-surface text-xs outline-none"
 />
 <textarea
 value={sec.heroSubtitle || ""}
 onChange={(e) =>
 onHeroTextChange(sec.id, "heroSubtitle", e.target.value)
 }
 placeholder={t("heroSubtitlePlaceholder")}
 rows={2}
 className="px-4 py-2.5 border border-line-accent bg-surface text-xs outline-none resize-none"
 />
 <div className="flex flex-col space-y-2 bg-surface dark:bg-raised/50 p-3 border border-line-accent">
 <div className="flex items-center justify-between">
 <span className="text-[11px] font-bold text-subtle">
 {t("heroButtons")}
 </span>
 {(sec.heroButtons || []).length < 3 && (
 <Button
 type="button"
 onClick={() => onAddHeroBtn(sec.id)}
 aria-label={t("addButton")}
 className="p-1.5 bg-raised dark:bg-raised cursor-pointer"
 >
 <Plus className="w-3.5 h-3.5" />
 </Button>
 )}
 </div>
 {(sec.heroButtons || []).map((hb) => (
 <div key={hb.id} className="flex items-center gap-2">
 <input
 type="text"
 value={hb.label}
 onChange={(e) =>
 onUpdateHeroBtn(
 sec.id,
 hb.id,
 "label",
 e.target.value,
 )
 }
 className="px-4 py-2 text-xs border border-line-accent bg-surface flex-1 outline-none"
 />
 <ProSelect
 value={hb.variant || "Secondary Style"}
 onChange={(val) =>
 onUpdateHeroBtn(sec.id, hb.id, "variant", val ?? "")
 }
 options={[
 {
 value: "styles",
 items: ["Primary Style", "Secondary Style"],
 },
 ]}
 />
 <Button
 type="button"
 onClick={() => onRemoveHeroBtn(sec.id, hb.id)}
 aria-label={t("removeButton")}
 className="p-2 bg-surface cursor-pointer"
 >
 <Trash2 className="w-3.5 h-3.5" />
 </Button>
 </div>
 ))}
 </div>
 </div>
 </div>
 )}

 {sec.type === "footer" && (
 <div className="flex flex-col space-y-3 pt-2 border-t border-line dark:border-line">
 <span className="font-bold text-xs">
 {t("footerCustomization")}
 </span>
 <div className="grid grid-cols-1 gap-2">
 <input
 type="text"
 value={sec.footerTitle || ""}
 onChange={(e) =>
 onFooterTextChange(sec.id, "footerTitle", e.target.value)
 }
 placeholder={t("footerTitlePlaceholder")}
 className="px-4 py-2.5 border border-line-accent bg-surface text-xs outline-none"
 />
 <textarea
 value={sec.footerDescription || ""}
 onChange={(e) =>
 onFooterTextChange(
 sec.id,
 "footerDescription",
 e.target.value,
 )
 }
 placeholder={t("footerDescriptionPlaceholder")}
 rows={2}
 className="px-4 py-2.5 border border-line-accent bg-surface text-xs outline-none resize-none"
 />
 </div>
 </div>
 )}

 {sec.type === "slider" && (
 <div className="flex flex-col space-y-3 pt-2 border-t border-line dark:border-line">
 <span className="font-bold text-xs flex items-center gap-1">
 <ImageIcon className="w-3.5 h-3.5" /> {t("sliderCustomization")}
 </span>
 <div className="flex flex-col space-y-3">
 {(sec.sliderProducts || []).map((p) => (
 <div
 key={p.id}
 className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-surface dark:bg-raised/50 p-2.5 border border-line-accent"
 >
 <div className="flex flex-col gap-1">
 <label className="text-[10px] font-semibold text-subtle">
 {t("productTitle", { id: p.id })}
 </label>
 <input
 type="text"
 value={p.title}
 onChange={(e) =>
 onUpdateSliderProduct(
 sec.id,
 p.id,
 "title",
 e.target.value,
 )
 }
 className="px-3 py-2 text-xs border border-line-accent bg-surface outline-none"
 />
 </div>
 <div className="flex flex-col gap-1">
 <label className="text-[10px] font-semibold text-subtle">
 {t("price")}
 </label>
 <input
 type="text"
 value={p.price}
 onChange={(e) =>
 onUpdateSliderProduct(
 sec.id,
 p.id,
 "price",
 e.target.value,
 )
 }
 className="px-3 py-2 text-xs border border-line-accent bg-surface outline-none"
 />
 </div>
 <div className="flex flex-col gap-1">
 <label className="text-[10px] font-semibold text-subtle">
 {t("imageUrl")}
 </label>
 <input
 type="text"
 value={p.image}
 onChange={(e) =>
 onUpdateSliderProduct(
 sec.id,
 p.id,
 "image",
 e.target.value,
 )
 }
 className="px-3 py-2 text-xs border border-line-accent bg-surface outline-none"
 />
 </div>
 </div>
 ))}
 </div>
 </div>
 )}
 </div>
 ))}
 </div>
 );
};

export default StoreSectionsEditor;
