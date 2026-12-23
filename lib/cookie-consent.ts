import { POLICY_VERSION } from "@/lib/legal-meta";

export const COOKIE_CONSENT_KEY = "sp_cookie_consent";
export const COOKIE_VISITOR_KEY = "sp_consent_visitor";
export const COOKIE_CONSENT_EVENT = "sp-cookie-consent";
export const COOKIE_SETTINGS_EVENT = "sp-cookie-settings";

export type CookiePreferences = {
  version: string;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

export const readCookieConsent = (): CookiePreferences | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) return null;
    if (parsed.version !== POLICY_VERSION) return null;
    if (typeof parsed.analytics !== "boolean" || typeof parsed.marketing !== "boolean") {
      return null;
    }
    return {
      version: POLICY_VERSION,
      necessary: true,
      analytics: parsed.analytics,
      marketing: parsed.marketing,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
};

export const writeCookieConsent = (input: {
  analytics: boolean;
  marketing: boolean;
}): CookiePreferences => {
  const preferences: CookiePreferences = {
    version: POLICY_VERSION,
    necessary: true,
    analytics: input.analytics,
    marketing: input.marketing,
    updatedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(preferences));
  window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: preferences }));
  return preferences;
};

export const getConsentVisitorKey = () => {
  const existing = window.localStorage.getItem(COOKIE_VISITOR_KEY);
  if (existing && /^[A-Za-z0-9_-]{32,128}$/.test(existing)) return existing;
  const bytes = new Uint8Array(24);
  window.crypto.getRandomValues(bytes);
  const created = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  window.localStorage.setItem(COOKIE_VISITOR_KEY, created);
  return created;
};

export const canUseAnalytics = () => readCookieConsent()?.analytics === true;

export const canUseMarketing = () => readCookieConsent()?.marketing === true;

export const openCookieSettings = () => {
  window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
};
