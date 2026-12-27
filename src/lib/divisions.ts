export type DivisionId = "parent" | "studio" | "automate" | "ai";
export type SpecializedDivisionId = "studio" | "automate" | "ai";

export interface DivisionMeta {
  id: SpecializedDivisionId;
  name: string;
  shortName: string;
  href: string;
  theme: "dark" | "light";
  positioning: string;
  tagline: string;
  menuDescription: string;
  homeTitle: string;
  homeDescription: string;
  servicesPreview: string[];
  homeCta: string;
  navCtaLabel: string;
  navCtaHref: string;
}

export const SPECIALIZED_DIVISIONS: SpecializedDivisionId[] = [
  "studio",
  "automate",
  "ai",
];

export const DIVISION_META: Record<SpecializedDivisionId, DivisionMeta> = {
  studio: {
    id: "studio",
    name: "UPSHIFT Studio",
    shortName: "Studio",
    href: "/studio",
    theme: "dark",
    positioning: "Digital experiences that help businesses establish and grow their online presence.",
    tagline: "Design. Develop. Deliver.",
    menuDescription: "Digital experiences built for growth.",
    homeTitle: "Build Your Digital Presence.",
    homeDescription:
      "From high-performing websites to thoughtful user experiences, we create digital foundations that help businesses stand out.",
    servicesPreview: [
      "Website Development",
      "Landing Pages",
      "UI/UX Design",
      "Website Redesign",
    ],
    homeCta: "Explore Studio",
    navCtaLabel: "Start a Project",
    navCtaHref: "/studio#inquire",
  },
  automate: {
    id: "automate",
    name: "UPSHIFT Automate",
    shortName: "Automate",
    href: "/automate",
    theme: "light",
    positioning: "Intelligent automation that simplifies business operations.",
    tagline: "Connect. Automate. Scale.",
    menuDescription: "Intelligent workflows for better operations.",
    homeTitle: "Make Your Business Work Smarter.",
    homeDescription:
      "Connect systems, automate repetitive tasks and simplify the processes that keep your business running.",
    servicesPreview: [
      "AI Chatbots",
      "Lead Automation",
      "Workflow Automation",
      "CRM Integrations",
    ],
    homeCta: "Explore Automate",
    navCtaLabel: "Automate My Business",
    navCtaHref: "/automate#inquire",
  },
  ai: {
    id: "ai",
    name: "UPSHIFT AI",
    shortName: "AI",
    href: "/ai",
    theme: "light",
    positioning: "AI-powered customer communication and business assistance.",
    tagline: "Intelligence That Works For Your Business.",
    menuDescription: "AI-powered customer experiences.",
    homeTitle: "Bring Intelligence Into Every Interaction.",
    homeDescription:
      "Create smarter customer experiences with AI-powered assistants for communication, support and appointments.",
    servicesPreview: [
      "Voice Receptionist",
      "WhatsApp AI",
      "AI Customer Support",
      "Appointment Assistants",
    ],
    homeCta: "Explore AI",
    navCtaLabel: "Request Demo",
    navCtaHref: "/ai#inquire",
  },
};

export const ALL_DIVISION_LABELS: Record<DivisionId, string> = {
  parent: "UPSHIFT",
  studio: "UPSHIFT Studio",
  automate: "UPSHIFT Automate",
  ai: "UPSHIFT AI",
};

export function getActiveDivision(pathname: string): DivisionId {
  if (pathname === "/studio" || pathname.startsWith("/studio/")) return "studio";
  if (pathname === "/automate" || pathname.startsWith("/automate/")) return "automate";
  if (pathname === "/ai" || pathname.startsWith("/ai/")) return "ai";
  return "parent";
}

export function isLightRoute(pathname: string): boolean {
  return (
    pathname.startsWith("/products") ||
    pathname === "/automate" ||
    pathname.startsWith("/automate/") ||
    pathname === "/ai" ||
    pathname.startsWith("/ai/")
  );
}

export function isAutomateRoute(pathname: string): boolean {
  return pathname === "/automate" || pathname.startsWith("/automate/");
}

export function inferDivisionFromService(service: string): DivisionId {
  const s = service.toLowerCase();
  if (
    s.includes("voice") ||
    s.includes("whatsapp") ||
    s.includes("reception") ||
    s.includes("appointment") ||
    s.includes("ai customer support") ||
    s.includes("ai agent") ||
    s.includes("upshift chat")
  ) {
    return "ai";
  }
  if (
    s.includes("automation") ||
    s.includes("chatbot") ||
    s.includes("workflow") ||
    s.includes("crm") ||
    s.includes("enquiry") ||
    s.includes("lead") ||
    s.includes("erp")
  ) {
    return "automate";
  }
  if (
    s.includes("website") ||
    s.includes("landing page") ||
    s.includes("ui/ux") ||
    s.includes("redesign") ||
    s.includes("brand") ||
    s.includes("graphic") ||
    s.includes("web dev") ||
    s.includes("e-commerce")
  ) {
    return "studio";
  }
  return "parent";
}

export function normalizeDivision(value: string | null | undefined): DivisionId | null {
  if (!value) return null;
  const v = value.trim().toLowerCase();
  if (v === "studio" || v === "automate" || v === "ai" || v === "parent") return v;
  return null;
}
