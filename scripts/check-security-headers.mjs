import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "lib/security-headers.ts"), "utf8");
const nextConfig = readFileSync(join(root, "next.config.ts"), "utf8");
const proxySource = readFileSync(join(root, "proxy.ts"), "utf8");
const layoutSource = readFileSync(join(root, "app/[locale]/layout.tsx"), "utf8");
const routingSource = readFileSync(join(root, "i18n/routing.ts"), "utf8");

assert.match(source, /X-Frame-Options.*DENY/);
assert.match(source, /X-Content-Type-Options.*nosniff/);
assert.match(source, /frame-ancestors 'none'/);
assert.match(source, /form-action 'self'/);
assert.match(source, /script-src 'self' 'nonce-\$\{nonce\}' 'strict-dynamic'/);
assert.match(source, /style-src 'self' 'nonce-\$\{nonce\}'/);
assert.match(source, /style-src-elem 'self' 'nonce-\$\{nonce\}'/);
assert.doesNotMatch(source, /"style-src-elem 'self' 'nonce-\$\{nonce\}'"/);
assert.match(source, /style-src-attr 'unsafe-inline'/);
assert.match(source, /object-src 'none'/);
assert.match(source, /max-age=31536000; includeSubDomains/);
assert.doesNotMatch(source, /script-src[^;\n]*'unsafe-inline'/);
assert.doesNotMatch(source, /style-src 'self' 'unsafe-inline'/);
assert.doesNotMatch(source, /style-src 'self' 'nonce-\$\{nonce\}' 'unsafe-inline'/);

assert.match(nextConfig, /poweredByHeader:\s*false/);
assert.match(nextConfig, /nextConfigSecurityHeaders/);
assert.match(nextConfig, /nextConfigStaticCspHeaders/);
assert.match(nextConfig, /sitemap\.xml/);
assert.match(nextConfig, /robots\.txt/);
assert.match(nextConfig, /\/api\/:path\*/);
assert.match(nextConfig, /\/_next\/:path\*/);
assert.match(nextConfig, /Cache-Control/);

assert.match(proxySource, /buildContentSecurityPolicy/);
assert.match(proxySource, /x-nonce/);
assert.match(proxySource, /applySecurityHeaders/);
assert.match(proxySource, /httpOnly:\s*true/);
assert.match(proxySource, /NEXT_LOCALE/);

assert.match(layoutSource, /headers\(\)/);
assert.match(layoutSource, /nonce=\{nonce\}/);
assert.match(layoutSource, /CspNonceProvider/);
assert.match(layoutSource, /dynamicParams\s*=\s*false/);
assert.doesNotMatch(layoutSource, /meta name="csp-nonce"/);

const apiSource = readFileSync(join(root, "lib/api.ts"), "utf8");
assert.match(apiSource, /NODE_ENV === "production"\) return ""/);
assert.match(apiSource, /OAUTH_ALLOWED_HOSTS/);

const proxyRoute = readFileSync(join(root, "app/api/[...path]/route.ts"), "utf8");
assert.doesNotMatch(proxyRoute, /x-forwarded-for/);
assert.doesNotMatch(proxyRoute, /x-real-ip/);
assert.match(proxyRoute, /SESSION_COOKIE_NAMES/);
assert.match(proxyRoute, /"location"/);
assert.match(proxyRoute, /sp_csrf/);
assert.match(proxyRoute, /x-csrf-token/);
assert.match(proxyRoute, /Cache-Control/);
assert.match(proxyRoute, /Cross-site request blocked/);

const loginPage = readFileSync(join(root, "app/[locale]/log-in/page.tsx"), "utf8");
const loginForm = readFileSync(join(root, "app/[locale]/log-in/login-form.tsx"), "utf8");
assert.match(loginPage, /readServerCsrfToken/);
assert.match(loginForm, /name="csrf_token"|CsrfField/);
assert.match(loginForm, /method="post"/);

const apiSourceCsrf = readFileSync(join(root, "lib/api.ts"), "utf8");
assert.match(apiSourceCsrf, /csrfRequestHeaders/);

const safeHref = readFileSync(join(root, "lib/safe-href.ts"), "utf8");
assert.match(safeHref, /export function cssUrl/);
assert.match(safeHref, /isSafeCheckoutUrl/);

const robotsRoute = readFileSync(join(root, "app/robots.txt/route.ts"), "utf8");
const sitemapRoute = readFileSync(join(root, "app/sitemap.xml/route.ts"), "utf8");
assert.match(robotsRoute, /text\/plain/);
assert.match(robotsRoute, /buildStaticContentSecurityPolicy/);
assert.match(sitemapRoute, /application\/xml/);
assert.match(sitemapRoute, /buildStaticContentSecurityPolicy/);
assert.match(routingSource, /sameSite:\s*"lax"/);
assert.match(routingSource, /httpOnly:\s*true/);
assert.match(proxySource, /serializeLocaleCookie|HttpOnly/);
assert.match(proxySource, /sp_csrf/);
assert.match(proxySource, /x-csrf-token/);

console.log("security-headers static checks passed");
