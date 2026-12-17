import { NextResponse } from "next/server";
import { localeCodes } from "@/i18n/locales";
import {
  applySecurityHeaders,
  buildStaticContentSecurityPolicy,
} from "@/lib/security-headers";

export const runtime = "nodejs";
export const dynamic = "force-static";

const siteOrigin = () => {
  const configured = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    ""
  ).replace(/\/+$/, "");
  if (configured) return configured;
  return process.env.NODE_ENV === "production"
    ? "https://sellpoint-pn8k.onrender.com"
    : "http://localhost:3000";
};

const STATIC_PATHS = [
  "",
  "/search",
  "/contact",
  "/plans",
  "/log-in",
  "/registration",
] as const;

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const buildSitemapBody = () => {
  const origin = siteOrigin();
  const lastModified = new Date().toISOString();
  const urls = localeCodes.flatMap((locale) =>
    STATIC_PATHS.map((path) => {
      const loc = `${origin}/${locale}${path}`;
      const priority = path === "" ? "1.0" : "0.7";
      const changefreq = path === "" ? "daily" : "weekly";
      return [
        "  <url>",
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${lastModified}</lastmod>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        "  </url>",
      ].join("\n");
    }),
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
};

export function GET() {
  const response = new NextResponse(buildSitemapBody(), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, must-revalidate",
    },
  });
  applySecurityHeaders(response.headers, {
    csp: buildStaticContentSecurityPolicy(),
  });
  return response;
}
