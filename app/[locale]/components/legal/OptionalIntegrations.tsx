"use client";

import { useEffect, useState } from "react";
import {
  COOKIE_CONSENT_EVENT,
  canUseAnalytics,
  canUseMarketing,
} from "@/lib/cookie-consent";

/**
 * Optional analytics and marketing technologies may load only after consent.
 * SellPoint currently has no third-party analytics or marketing scripts.
 * Any future optional script must be added here and remain gated.
 */
const OptionalIntegrations = () => {
  const [analyticsAllowed, setAnalyticsAllowed] = useState(false);
  const [marketingAllowed, setMarketingAllowed] = useState(false);

  useEffect(() => {
    const sync = () => {
      setAnalyticsAllowed(canUseAnalytics());
      setMarketingAllowed(canUseMarketing());
    };
    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, []);

  if (!analyticsAllowed && !marketingAllowed) return null;

  return null;
};

export default OptionalIntegrations;
