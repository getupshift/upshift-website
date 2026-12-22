import { z } from "zod";

export const PREFERRED_CONTACT_OPTIONS = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone Call" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "video_call", label: "Video Call" },
] as const;

export type PreferredContactValue = (typeof PREFERRED_CONTACT_OPTIONS)[number]["value"];

export const demoRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(140, "Name is too long."),
  businessEmail: z
    .string()
    .trim()
    .email("Please enter a valid business email address.")
    .max(180),
  company: z
    .string()
    .trim()
    .min(1, "Please enter your company or organization name.")
    .max(160),
  productSlug: z.string().trim().max(120).optional().or(z.literal("")),
  productName: z
    .string()
    .trim()
    .min(2, "Please select a product of interest.")
    .max(140),
  requirements: z
    .string()
    .trim()
    .min(10, "Please share a brief note on what you'd like to explore (at least 10 characters).")
    .max(4000, "Please keep requirements under 4,000 characters."),
  preferredContactMethod: z.enum(["email", "phone", "whatsapp", "video_call"]),
  contactDetail: z.string().trim().max(80).optional().or(z.literal("")),
  consentAccepted: z
    .boolean()
    .refine((v) => v === true, "Please confirm privacy consent before submitting."),
  sourcePage: z.string().trim().max(200).optional(),
  website: z.string().max(200).optional(), // honeypot
  formStartedAt: z.number().optional(),
});

export type DemoRequestFormValues = z.infer<typeof demoRequestSchema>;

export const waitlistSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(180),
  name: z.string().trim().max(140).optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  productSlug: z.string().trim().min(2).max(120),
  productName: z.string().trim().min(2).max(140).optional(),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  consentAccepted: z
    .boolean()
    .refine((v) => v === true, "Please confirm privacy consent to join early access."),
  sourcePage: z.string().trim().max(200).optional(),
  website: z.string().max(200).optional(), // honeypot
  formStartedAt: z.number().optional(),
});

export type WaitlistFormValues = z.infer<typeof waitlistSchema>;
