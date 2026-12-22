/**
 * Central, configurable brand and business configuration.
 */

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const siteUrl =
  rawSiteUrl && rawSiteUrl.length > 0
    ? rawSiteUrl.replace(/\/+$/, "")
    : "http://localhost:3000";

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || "UPSHIFT",
  isWorkingName: true,
  tagline: "Move Business Forward.",
  footerTagline: "Built for What's Next.",
  shortDescription:
    "A digital growth and technology agency bringing strategy, creativity, AI automation, and engineering together to help ambitious businesses move forward.",
  siteUrl,
  isProductionUrlConfigured: Boolean(
    rawSiteUrl && !rawSiteUrl.includes("localhost")
  ),
  locale: "en_IN",
  language: "en",
  lastUpdatedLegal: "December 22, 2026",
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "getupshift1@gmail.com",
    emailPlaceholder: "getupshift1@gmail.com",
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "+91 62890 56881",
    phonePlaceholder: "+91 62890 56881",
    location: process.env.NEXT_PUBLIC_LOCATION?.trim() || null,
    locationPlaceholder: "[City, State, India]",
    responseTimeNote: "Typical response time: within 1–2 business days.",
  },
  legal: {
    entityName: "[Legal Business Name — e.g., UPSHIFT Digital Pvt. Ltd.]",
    registeredAddress: "[Registered Office Address, City, State, PIN Code, India]",
    jurisdiction: "[City, State, India — subject to legal review]",
    grievanceOfficer: "[Designated Grievance / Privacy Contact Name]",
    privacyEmail:
      process.env.NEXT_PUBLIC_PRIVACY_EMAIL?.trim() || "getupshift1@gmail.com",
    legalEmail:
      process.env.NEXT_PUBLIC_LEGAL_EMAIL?.trim() || "getupshift1@gmail.com",
    effectiveDate: "December 22, 2026",
    lastUpdated: "December 22, 2026",
    analyticsEnabled: false,
    analyticsSummary:
      "No third-party advertising trackers or analytics cookies are enabled in this codebase by default.",
  },
  social: [
    { label: "LinkedIn", href: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN || null },
    { label: "Instagram", href: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || null },
    { label: "X", href: process.env.NEXT_PUBLIC_SOCIAL_X || null },
    { label: "GitHub", href: process.env.NEXT_PUBLIC_SOCIAL_GITHUB || null },
  ] as const,
  nav: [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: "Products", href: "/products" },
    { label: "Solutions", href: "/solutions" },
    { label: "Work", href: "/work" },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
    { label: "Insights", href: "/insights" },
  ] as const,
  copyrightYear: 2026,
} as const;

export const getDisplayContactEmail = () =>
  siteConfig.contact.email ?? siteConfig.contact.emailPlaceholder;
