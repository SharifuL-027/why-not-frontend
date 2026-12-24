// Single source of truth for legal/business details and policy versions.
// Bump a version whenever the matching policy text changes, so new consent
// records point at the wording the person actually agreed to.

export const BUSINESS = {
  name: "WHY NOT YOU",
  nameBn: "হোয়াই নট ইউ",
  tagline: "Know yourself. Change yourself.",
  licence: "TRAD/DNCC/012499/2026",
  licenceIssuer: "Dhaka North City Corporation",
  licenceIssuerShort: "DNCC",
  // Registered address, as written on the trade licence.
  address: "Plot-21, Avenue-1, Block-F, Section-2, Mirpur, Dhaka-1216",
  email: "whynotyou.psy@gmail.com",
  phone: "+880 1355-470255",
  phoneHref: "tel:+8801355470255",
  whatsappHref: "https://wa.me/8801355470255",
  website: "https://www.whynotyoupsy.com",
} as const;

export const POLICY_VERSIONS = {
  terms: "2026-11-16",
  privacy: "2026-11-15",
  refunds: "2026-11-16",
} as const;

// Version tag for the consent statements shown in the app (not the policies).
export const CONSENT_STATEMENT_VERSION = "2026-11-28";

export const REPORT_RETENTION_DAYS = 365;

/**
 * Privacy Policy §18: analytics / advertising tools must never be active on
 * test, assessment, report or counselling pages. No such tools are installed
 * today; anything added later must check this before loading.
 */
const ANALYTICS_BLOCKED_PREFIXES = [
  "/tests",
  "/assessment",
  "/sample-report",
  "/selection",
  "/image-quiz",
  "/report",
  "/mcrr-report",
  "/rrs-report",
  "/mhs-report",
  "/counselling",
];

export function isAnalyticsBlockedPath(pathname: string): boolean {
  return ANALYTICS_BLOCKED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}

/**
 * Optional research consent (Privacy Policy §10) applies to new Bangla
 * instruments. An instrument opts in or out with `data.research.enabled`;
 * without that flag, "-bd" instruments are treated as research instruments.
 * Keep in sync with the backend helper in utils/consent.ts.
 */
export function isResearchEligible(slug?: string, data?: any): boolean {
  const flag = data?.research?.enabled;
  if (typeof flag === "boolean") return flag;
  return !!slug && slug.toLowerCase().endsWith("-bd");
}
