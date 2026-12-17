import { NextResponse } from "next/server";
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

const buildRobotsBody = () => {
  const origin = siteOrigin();
  return [
    "User-Agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /*/dashboard",
    "Disallow: /*/dashboard/",
    "Disallow: /*/my-chat",
    "Disallow: /*/my-chat/",
    "Disallow: /*/account",
    "Disallow: /*/account/",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");
};

export function GET() {
  const response = new NextResponse(buildRobotsBody(), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, must-revalidate",
    },
  });
  applySecurityHeaders(response.headers, {
    csp: buildStaticContentSecurityPolicy(),
  });
  return response;
}
