import { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { resolveApiProxyTarget } from "./lib/api-proxy-target";
import {
  nextConfigSecurityHeaders,
  nextConfigStaticCspHeaders,
} from "./lib/security-headers";

const uploadTarget = resolveApiProxyTarget();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["192.168.0.248", "172.20.10.8"],
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "1000",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "1000",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "sellpoint-backend-86i1.onrender.com",
        pathname: "/uploads/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: nextConfigSecurityHeaders(),
      },
      // proxy matcher skips API, Next internals, and dotted paths. Attach a
      // non-executable CSP so ZAP and browsers still see the header there.
      {
        source: "/api",
        headers: [
          ...nextConfigStaticCspHeaders(),
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          ...nextConfigStaticCspHeaders(),
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/uploads",
        headers: nextConfigStaticCspHeaders(),
      },
      {
        source: "/uploads/:path*",
        headers: nextConfigStaticCspHeaders(),
      },
      {
        source: "/_next/:path*",
        headers: nextConfigStaticCspHeaders(),
      },
      {
        source: "/:file(.*\\..*)",
        headers: nextConfigStaticCspHeaders(),
      },
      {
        source: "/sitemap.xml",
        headers: nextConfigStaticCspHeaders(),
      },
      {
        source: "/robots.txt",
        headers: nextConfigStaticCspHeaders(),
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: `${uploadTarget}/uploads/:path*`,
      },
    ];
  },
  experimental: {
    agentUpgrade: "security",
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
