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

export const contactSchema = z.object({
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
