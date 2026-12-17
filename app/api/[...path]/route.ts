import { timingSafeEqual } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { resolveApiProxyTarget } from "@/lib/api-proxy-target";
import {
  applySecurityHeaders,
  buildStaticContentSecurityPolicy,
} from "@/lib/security-headers";

const apiSecurityHeaders = (headers: Headers) =>
  applySecurityHeaders(headers, { csp: buildStaticContentSecurityPolicy() });

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
]);

const REQUEST_HEADER_ALLOW = new Set([
  "accept",
  "accept-language",
  "authorization",
  "content-type",
  "cookie",
  "origin",
  "referer",
  "user-agent",
  "x-csrf-token",
  "x-locale",
  "x-payment-signature",
  "x-requested-with",
]);

const SESSION_COOKIE_NAMES = new Set([
  "sp_access",
  "sp_refresh",
  "sp_device",
  "sp_oauth_state",
  "sp_csrf",
]);

const stripCookieDomain = (value: string) =>
  value
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part && !/^domain=/i.test(part))
    .join("; ");

const filterSessionCookies = (cookieHeader: string) => {
  const kept: string[] = [];
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const name = trimmed.split("=")[0]?.trim();
    if (name && SESSION_COOKIE_NAMES.has(name)) {
      kept.push(trimmed);
    }
  }
  return kept.join("; ");
};

const buildTargetUrl = (request: NextRequest, pathSegments: string[]) => {
  if (pathSegments.some((segment) => segment === ".." || segment.includes("\\"))) {
    throw new Error("Invalid proxy path");
  }
  const target = resolveApiProxyTarget();
  const path = pathSegments.map(encodeURIComponent).join("/");
  const url = new URL(`${target}/api/${path}`);
  url.search = request.nextUrl.search;
  return url;
};

const forwardRequestHeaders = (request: NextRequest) => {
  const headers = new Headers();
  request.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (HOP_BY_HOP.has(lower)) return;
    if (!REQUEST_HEADER_ALLOW.has(lower)) return;
    if (lower === "cookie") {
      const filtered = filterSessionCookies(value);
      if (filtered) headers.set(key, filtered);
      return;
    }
    headers.set(key, value);
  });
  return headers;
};

const STRIP_UPSTREAM_HEADERS = new Set([
  "x-powered-by",
  "server",
  "x-aspnet-version",
  "x-aspnetmvc-version",
  "access-control-allow-origin",
  "access-control-allow-credentials",
  "access-control-allow-headers",
  "access-control-allow-methods",
  "access-control-expose-headers",
  "access-control-max-age",
  "location",
]);

const applyResponseHeaders = (upstream: Response, headers: Headers) => {
  upstream.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (HOP_BY_HOP.has(lower)) return;
    if (STRIP_UPSTREAM_HEADERS.has(lower)) return;
    if (lower === "set-cookie") return;
    if (lower === "content-encoding") return;
    headers.set(key, value);
  });

  const setCookies =
    typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : [];

  for (const cookie of setCookies) {
    headers.append("set-cookie", stripCookieDomain(cookie));
  }
};

const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const requestOrigins = (request: NextRequest) => {
  const origins = new Set<string>([request.nextUrl.origin]);
  const host = request.headers.get("host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto =
    forwardedProto === "http" || forwardedProto === "https"
      ? forwardedProto
      : request.nextUrl.protocol.replace(":", "");
  if (host) origins.add(`${proto}://${host}`);
  return origins;
};

const originAllowed = (request: NextRequest) => {
  const expected = requestOrigins(request);
  const origin = request.headers.get("origin");
  if (origin) return expected.has(origin);
  const referer = request.headers.get("referer");
  if (!referer) return false;
  try {
    return expected.has(new URL(referer).origin);
  } catch {
    return false;
  }
};

const tokensEqual = (left: string, right: string) => {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length > 0 && a.length === b.length && timingSafeEqual(a, b);
};

const csrfAllowed = (request: NextRequest) => {
  const cookie = request.cookies.get("sp_csrf")?.value?.trim() ?? "";
  const header = request.headers.get("x-csrf-token")?.trim() ?? "";
  return tokensEqual(cookie, header);
};

const blocked = (message: string, status: number) => {
  const response = NextResponse.json({ message }, { status });
  apiSecurityHeaders(response.headers);
  response.headers.set("Cache-Control", "no-store");
  return response;
};

const proxyRequest = async (
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) => {
  try {
    const method = request.method.toUpperCase();
    if (unsafeMethods.has(method)) {
      if (!originAllowed(request) || !csrfAllowed(request)) {
        return blocked("Cross-site request blocked", 403);
      }
    }

    const { path } = await context.params;
    const segments = Array.isArray(path) ? path : [];
    if (segments.length === 0) {
      const notFound = NextResponse.json({ message: "Not found" }, { status: 404 });
      apiSecurityHeaders(notFound.headers);
      notFound.headers.set("Cache-Control", "no-store");
      return notFound;
    }

    const targetUrl = buildTargetUrl(request, segments);
    const headers = forwardRequestHeaders(request);
    const body =
      method === "GET" || method === "HEAD"
        ? undefined
        : await request.arrayBuffer();

    const upstream = await fetch(targetUrl, {
      method,
      headers,
      body,
      redirect: "manual",
      cache: "no-store",
    });

    const responseHeaders = new Headers();
    applyResponseHeaders(upstream, responseHeaders);
    apiSecurityHeaders(responseHeaders);
    responseHeaders.set("Cache-Control", "no-store");
    if (!responseHeaders.get("content-type")) {
      responseHeaders.set("Content-Type", "application/json; charset=utf-8");
    }
    const payload = await upstream.arrayBuffer();

    return new NextResponse(payload, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch {
    const failure = NextResponse.json({ message: "Bad gateway" }, { status: 502 });
    apiSecurityHeaders(failure.headers);
    failure.headers.set("Cache-Control", "no-store");
    return failure;
  }
};

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
export const HEAD = proxyRequest;
