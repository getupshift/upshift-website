import { z } from "zod";

export const SERVICE_OPTIONS = [
  "AI Agent Development",
  "AI Automation",
  "Data & Analytics",
  "Data Science",
  "SaaS Product Development",
  "Custom Software & Web Apps",
  "Website Development",
  "Mobile App Development",
  "CRM Development",
  "ERP & Custom Business Systems",
  "Cloud & DevOps",
  "SEO, GEO & AEO",
  "Graphic Design & Branding",
  "Multiple Services / Full Digital Upgrade",
  "Something Different / Not Sure Yet",
] as const;

export const BUDGET_OPTIONS = [
  "Prefer to discuss",
  "Under ₹1,50,000 / $2k",
  "₹1,50,000 – ₹4,00,000 / $2k – $5k",
  "₹4,00,000 – ₹10,00,000 / $5k – $12k",
  "₹10,00,000+ / $12k+",
] as const;

export const DIVISION_IDS = ["parent", "studio", "automate", "ai"] as const;
export type ContactDivision = (typeof DIVISION_IDS)[number];

export const STUDIO_SERVICE_OPTIONS = [
  "Website Development",
  "Landing Page Development",
  "UI/UX Design",
  "Business Websites",
  "Website Redesign",
  "E-commerce Website",
  "Brand & Digital Identity",
  "Multiple Studio Services",
] as const;

export const STUDIO_TIMELINE_OPTIONS = [
  "Flexible / Not sure yet",
  "ASAP (2–4 weeks)",
  "1–2 months",
  "2–3 months",
  "3+ months",
] as const;

export const AUTOMATE_SERVICE_OPTIONS = [
  "AI Chatbots",
  "Lead Automation",
  "Customer Enquiry Automation",
  "Workflow Automation",
  "CRM Integrations",
  "Multiple Automation Workflows",
  "Not Sure Yet — Help Us Map It",
] as const;

export const AI_SOLUTION_OPTIONS = [
  "AI Voice Receptionist",
  "WhatsApp AI Agents",
  "AI Customer Support",
  "AI Appointment Assistants",
  "UPSHIFT Chat Product Demo",
  "UPSHIFT Reception Product Demo",
  "Multiple AI Assistants",
  "Not Sure Yet",
] as const;

export const AI_USAGE_OPTIONS = [
  "Prefer to discuss",
  "Under 500 conversations / month",
  "500 – 2,500 conversations / month",
  "2,500 – 10,000 conversations / month",
  "10,000+ conversations / month",
] as const;

export const contactSchema = z.object({
  division: z.enum(DIVISION_IDS).optional(),
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  businessName: z
    .string()
    .trim()
    .min(2, "Please enter your business or project name.")
    .max(140, "Business name must be 140 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(180, "Email address looks too long."),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number must be 30 characters or fewer.")
    .optional()
    .or(z.literal("")),
  service: z.string().trim().min(2, "Please select a service you are interested in."),
  budget: z.string().trim().optional().or(z.literal("")),
  description: z
    .string()
    .trim()
    .min(15, "Tell us a bit more about your project (at least 15 characters).")
    .max(3000, "Please keep the description under 3,000 characters."),
  timeline: z.string().trim().max(120).optional().or(z.literal("")),
  existingTools: z.string().trim().max(400).optional().or(z.literal("")),
  businessProblem: z.string().trim().max(2000).optional().or(z.literal("")),
  expectedUsage: z.string().trim().max(300).optional().or(z.literal("")),
  additionalInfo: z.string().trim().max(2000).optional().or(z.literal("")),
  sourcePage: z.string().trim().max(240).optional().or(z.literal("")),
  formStartedAt: z.number().optional(),
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

export const CONSULTATION_CHIPS = [
  "AI agent",
  "Automation",
  "Website",
  "Mobile app",
  "CRM / ERP",
  "SEO, GEO & AEO",
  "Branding",
  "Not sure yet",
] as const;

export const consultationSchema = z.object({
  type: z.literal("consultation"),
  division: z.enum(DIVISION_IDS).optional(),
  sourcePage: z.string().trim().max(240).optional().or(z.literal("")),
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(100, "Name must be 100 characters or fewer."),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone or WhatsApp number.")
    .max(24, "Phone number looks too long.")
    .refine(
      (v) => /^[+\d\s()-]{7,24}$/.test(v) && v.replace(/\D/g, "").length >= 7,
      "Please enter a valid phone or WhatsApp number."
    ),
  needs: z
    .array(z.string().trim().min(1))
    .min(1, "Select at least one option so we know what you need.")
    .max(CONSULTATION_CHIPS.length),
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ConsultationFormValues = z.infer<typeof consultationSchema>;
