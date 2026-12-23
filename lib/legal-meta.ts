export const POLICY_VERSION = "2026-12-22";
export const POLICY_UPDATED_AT = "2026-12-22";

export const LEGAL_SLUGS = [
  "terms",
  "privacy",
  "cookies",
  "acceptable-use",
  "advertising",
  "buyer-seller",
  "subscriptions",
  "intellectual-property",
  "suspension",
  "disclaimer",
] as const;

export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export const isLegalSlug = (value: string): value is LegalSlug =>
  (LEGAL_SLUGS as readonly string[]).includes(value);

export const legalHref = (slug: LegalSlug) => `/legal/${slug}`;
