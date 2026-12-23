import type { HeaderButtonConfig } from "@/lib/store-editor.types";
import { isStoreHeaderIconName } from "@/lib/store-header-icons";

export const HEADER_BUTTON_LIMIT = 8;
export const HEADER_BUTTON_LABEL_MAX = 40;
export const HEADER_BUTTON_HREF_MAX = 300;

const INTERNAL_PATH = /^\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]*$/;
const HASH_HREF = /^#[A-Za-z][A-Za-z0-9_-]{0,63}$/;

export const isSafeHeaderButtonHref = (value: string | null | undefined) => {
 if (!value) return false;
 const href = value.trim();
 if (!href || href.length > HEADER_BUTTON_HREF_MAX) return false;
 if (/[\u0000-\u001F\u007F\s]/.test(href)) return false;

 const lower = href.toLowerCase();
 if (
 lower.includes("javascript:") ||
 lower.includes("data:") ||
 lower.includes("vbscript:") ||
 lower.includes("blob:")
 ) {
 return false;
 }

 if (href.startsWith("#")) return HASH_HREF.test(href);

 if (href.startsWith("/")) {
 if (href.startsWith("//") || href.includes("\\") || href.includes("..")) {
 return false;
 }
 return INTERNAL_PATH.test(href);
 }

 try {
 const url = new URL(href);
 if (url.protocol !== "https:") return false;
 if (url.username || url.password) return false;
 if (!url.hostname) return false;
 return true;
 } catch {
 return false;
 }
};

export const isExternalHeaderButtonHref = (href: string) =>
 href.trim().startsWith("https://");

export const headerButtonsAreValid = (
 buttons: HeaderButtonConfig[] | undefined,
) => {
 if (!buttons) return true;
 if (buttons.length > HEADER_BUTTON_LIMIT) return false;

 return buttons.every((button) => {
 const label = button.label?.trim() ?? "";
 return (
 Boolean(button.id?.trim()) &&
 label.length > 0 &&
 label.length <= HEADER_BUTTON_LABEL_MAX &&
 isStoreHeaderIconName(button.icon) &&
 isSafeHeaderButtonHref(button.href) &&
 typeof button.enabled === "boolean"
 );
 });
};

export const sectionsHaveValidHeaderButtons = (
 sections: Array<{ type?: string; headerButtons?: HeaderButtonConfig[] }>,
) =>
 sections.every(
 (section) =>
 section.type !== "header" || headerButtonsAreValid(section.headerButtons),
 );
