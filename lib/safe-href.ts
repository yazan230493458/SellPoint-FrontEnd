const UPLOAD_PATH = /^\/uploads\/[A-Za-z0-9._/-]+$/;
const DATA_IMAGE =
  /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

const isLocalHostname = (hostname: string) =>
  hostname === "localhost" || hostname === "127.0.0.1";

export function isSafeImageSrc(
  src: string | null | undefined,
): src is string {
  if (!src) return false;

  if (src.startsWith("data:image/")) {
    return DATA_IMAGE.test(src);
  }

  if (src.startsWith("/") && !src.startsWith("//") && !src.includes("\\") && !src.includes("..")) {
    if (UPLOAD_PATH.test(src) || src === "/placeholder.png") {
      return true;
    }
    // Same-origin static assets; reject characters that can break CSS url()
    return /^\/[A-Za-z0-9._/-]+$/.test(src) && !/[()'"\s]/.test(src);
  }

  try {
    const url = new URL(src);
    if (
      url.protocol === "http:" &&
      isLocalHostname(url.hostname) &&
      UPLOAD_PATH.test(url.pathname)
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/** Quote a CSS url() value so attacker-controlled paths cannot break out. */
export function cssUrl(src: string): string {
  return `url(${JSON.stringify(src)})`;
}

export function isSafeInternalHref(
  href: string | null | undefined,
): href is string {
  if (!href) return false;

  const value = href.trim();
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return false;
  }

  const lower = value.toLowerCase();
  return !lower.includes("javascript:") && !lower.includes("data:");
}

const CHECKOUT_HOST_SUFFIXES = [
  "moyasar.com",
  "paypal.com",
  "paypalobjects.com",
  "stripe.com",
];

export function isSafeCheckoutUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    const host = url.hostname.toLowerCase();
    return CHECKOUT_HOST_SUFFIXES.some(
      (suffix) => host === suffix || host.endsWith(`.${suffix}`),
    );
  } catch {
    return false;
  }
}
