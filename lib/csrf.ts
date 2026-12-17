export const CSRF_COOKIE = "sp_csrf";
export const CSRF_HEADER = "X-CSRF-Token";
export const CSRF_FIELD = "csrf_token";

export const readBrowserCsrfToken = () => {
  if (typeof document === "undefined") return "";
  const prefix = `${CSRF_COOKIE}=`;
  for (const part of document.cookie.split(";")) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(prefix)) continue;
    try {
      return decodeURIComponent(trimmed.slice(prefix.length));
    } catch {
      return "";
    }
  }
  return "";
};

export const csrfRequestHeaders = (): Record<string, string> => {
  const token = readBrowserCsrfToken();
  return token ? { [CSRF_HEADER]: token } : {};
};
