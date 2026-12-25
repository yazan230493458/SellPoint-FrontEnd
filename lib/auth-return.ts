import { localeCodes } from "@/i18n/locales";

const RETURN_KEY = "sellpoint-auth-return";
const CREATE_PATHS = new Set([
 "/create-ad",
 "/create-store",
 "/requests/create",
 "/freelance/services/new",
 "/freelance/projects/new",
]);

const localeSet = new Set<string>(localeCodes);

const stripLocale = (path: string) => {
 const segments = path.split("/");
 const maybeLocale = segments[1];
 if (!maybeLocale || !localeSet.has(maybeLocale)) return path;
 const rest = `/${segments.slice(2).join("/")}`;
 return rest === "/" ? "/" : rest.replace(/\/+$/, "") || "/";
};

export const safeReturnPath = (value: string | null | undefined) => {
 if (!value) return null;
 let decoded = value.trim();
 try {
 decoded = decodeURIComponent(decoded);
 } catch {
 return null;
 }
 if (!decoded.startsWith("/") || decoded.startsWith("//") || decoded.includes("\\") || decoded.includes("://")) {
 return null;
 }
 const [rawPath, rawQuery = ""] = decoded.split("?");
 const path = stripLocale(rawPath.split("#")[0] || "");
 if (!/^\/[A-Za-z0-9/_-]*$/.test(path) || path.includes("//") || path.includes("..")) {
 return null;
 }
 if (path === "/log-in" || path.startsWith("/log-in/") || path === "/registration" || path.startsWith("/oauth")) {
 return null;
 }
 if (rawQuery && !/^[A-Za-z0-9=&._%-]*$/.test(rawQuery)) return null;
 return rawQuery ? `${path}?${rawQuery}` : path;
};

export const rememberAuthReturn = (value: string | null | undefined) => {
 const path = safeReturnPath(value);
 if (!path || typeof window === "undefined") return path;
 sessionStorage.setItem(RETURN_KEY, path);
 return path;
};

export const readAuthReturn = () => {
 if (typeof window === "undefined") return null;
 const fromQuery = safeReturnPath(new URLSearchParams(window.location.search).get("next"));
 if (fromQuery) return fromQuery;
 return safeReturnPath(sessionStorage.getItem(RETURN_KEY));
};

export const consumeAuthReturn = (fallback = "/") => {
 const path = readAuthReturn() ?? fallback;
 if (typeof window !== "undefined") sessionStorage.removeItem(RETURN_KEY);
 return path;
};

export const clearAuthReturn = () => {
 if (typeof window !== "undefined") sessionStorage.removeItem(RETURN_KEY);
};

export const loginHref = (next: string) => {
 const path = rememberAuthReturn(next) ?? "/create-ad";
 return `/log-in?next=${encodeURIComponent(path)}`;
};

export const listingReturnPath = (pathname: string) =>
 CREATE_PATHS.has(pathname) ? pathname : "/create-ad";
