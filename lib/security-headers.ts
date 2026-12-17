/**
 * Shared browser security headers and nonce-based CSP for Next.js.
 * Keep directives aligned with next/font self-hosting, same-origin /api proxy,
 * /uploads rewrite, next-themes, React style attributes, and data: image previews.
 *
 * Note: Cloudflare Managed Challenge / bot-fight responses inject their own CSP
 * (often with unsafe-eval + challenges.cloudflare.com). That is CF edge policy,
 * not this application CSP.
 */

export const SECURITY_HEADER_VALUES = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "X-DNS-Prefetch-Control": "off",
} as const;

/** One year; includeSubDomains covers host-only subdomains of this site. */
export const HSTS_VALUE = "max-age=31536000; includeSubDomains";

const sharedLockdownDirectives = [
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "frame-src 'none'",
  "manifest-src 'self'",
] as const;

/**
 * Nonce CSP for HTML document responses (set from proxy per request).
 *
 * style-src deliberately omits 'unsafe-inline'. Element styles (<style>) must
 * carry the request nonce. React `style={{...}}` attributes are covered by the
 * CSP3 style-src-attr directive (required for current React/Next UI).
 * Do not collapse style-src-attr back into style-src 'unsafe-inline' — that is
 * what ZAP flags and weakens stylesheet injection defenses.
 */
export const buildContentSecurityPolicy = (nonce: string) => {
  const isDev = process.env.NODE_ENV === "development";

  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'nonce-${nonce}'`,
    `style-src-elem 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    ...sharedLockdownDirectives,
  ];

  if (!isDev) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
};

/**
 * Static CSP for non-HTML / middleware-skipped routes (sitemap, robots, API JSON).
 * No scripts or styles are expected to execute in these responses.
 */
export const buildStaticContentSecurityPolicy = () => {
  const isDev = process.env.NODE_ENV === "development";
  const directives = [
    "default-src 'none'",
    "script-src 'none'",
    "style-src 'none'",
    "img-src 'none'",
    "font-src 'none'",
    "connect-src 'none'",
    "media-src 'none'",
    "worker-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "manifest-src 'none'",
  ];

  if (!isDev) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
};

export const applySecurityHeaders = (
  headers: Headers,
  options?: { csp?: string; includeHsts?: boolean },
) => {
  for (const [key, value] of Object.entries(SECURITY_HEADER_VALUES)) {
    headers.set(key, value);
  }

  if (options?.csp) {
    headers.set("Content-Security-Policy", options.csp);
  }

  const includeHsts =
    options?.includeHsts ??
    (process.env.NODE_ENV === "production" && process.env.DISABLE_HSTS !== "1");
  if (includeHsts) {
    headers.set("Strict-Transport-Security", HSTS_VALUE);
  }
};

export const nextConfigSecurityHeaders = (): Array<{ key: string; value: string }> => {
  const headers: Array<{ key: string; value: string }> = Object.entries(
    SECURITY_HEADER_VALUES,
  ).map(([key, value]) => ({
    key,
    value,
  }));

  if (process.env.NODE_ENV === "production" && process.env.DISABLE_HSTS !== "1") {
    headers.push({
      key: "Strict-Transport-Security",
      value: HSTS_VALUE,
    });
  }

  return headers;
};

export const nextConfigStaticCspHeaders = (): Array<{ key: string; value: string }> => [
  ...nextConfigSecurityHeaders(),
  {
    key: "Content-Security-Policy",
    value: buildStaticContentSecurityPolicy(),
  },
];
