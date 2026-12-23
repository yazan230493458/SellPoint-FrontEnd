"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { apiRequest } from "@/lib/api";
import { useUserStore } from "@/store/user.store";

const allowedPrefixes = ["/legal", "/contact", "/log-in", "/registration", "/oauth"];

const ConsentGate = () => {
  const pathname = usePathname();
  const router = useRouter();
  const sessionReady = useUserStore((state) => state.sessionReady);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!sessionReady || !isAuthenticated) return;
    if (allowedPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
      return;
    }

    let cancelled = false;
    void apiRequest<{ needsAcceptance?: boolean }>("/api/legal/me")
      .then((status) => {
        if (cancelled || !status.needsAcceptance) return;
        router.replace("/legal/accept");
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, pathname, router, sessionReady]);

  return null;
};

export default ConsentGate;
