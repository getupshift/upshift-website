export interface TechItem {
  name: string;
  category: "Frontend & Motion" | "Backend & Data" | "Commerce & CMS" | "AI & Automation";
  role: string;
}

/**
 * Listed strictly as technologies and platforms relevant to the services we build.
 * None of these entries represent official partnerships, certifications, or endorsements
 * unless explicitly verified later.
 */
export const techEcosystem: TechItem[] = [
  { name: "Next.js", category: "Frontend & Motion", role: "App Router & SEO performance" },
  { name: "React", category: "Frontend & Motion", role: "Interactive user interfaces" },
  { name: "TypeScript", category: "Frontend & Motion", role: "Reliable typed engineering" },
  { name: "Three.js", category: "Frontend & Motion", role: "3D WebGL storytelling" },
  { name: "GSAP", category: "Frontend & Motion", role: "Scroll-choreographed motion" },
  { name: "Node.js", category: "Backend & Data", role: "APIs & backend services" },
  { name: "Python", category: "Backend & Data", role: "Data & automation scripts" },
  { name: "PostgreSQL", category: "Backend & Data", role: "Structured relational data" },
  { name: "Supabase", category: "Backend & Data", role: "Managed database & auth" },
  { name: "Shopify", category: "Commerce & CMS", role: "E-commerce storefronts" },
  { name: "Webflow", category: "Commerce & CMS", role: "Rapid marketing sites" },
  { name: "WordPress", category: "Commerce & CMS", role: "Flexible editorial CMS" },
  { name: "AI APIs", category: "AI & Automation", role: "Assistants & smart triage" },
  { name: "Workflow Automation", category: "AI & Automation", role: "Connected multi-app flows" },
];
