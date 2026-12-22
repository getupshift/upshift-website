import type { ProductMockupVariant } from "@/lib/products-shared";

export interface ProductPresentation {
  /** Short, plain-English 3-5 word summary for non-technical readers */
  simpleLabel: string;
  /** Question a business owner actually asks themselves */
  painQuestion: string;
  /** Plain-English phrase describing what manual task this replaces */
  replaces: string;
  /** Non-technical audience pills */
  bestFor: string[];
  /** Subtle top accent bar gradient */
  topBarClass: string;
  /** Tinted soft background for small highlight pills */
  tintClass: string;
  /** Icon chip styling */
  iconChipClass: string;
  /** Accent text color readable on light backgrounds (WCAG AA+) */
  accentTextClass: string;
  /** Accent dot color */
  accentDotClass: string;
}

const PRESENTATION_BY_VARIANT: Record<ProductMockupVariant, ProductPresentation> = {
  chat: {
    simpleLabel: "Replies to customer messages",
    painQuestion: "Too many unanswered messages?",
    replaces: "Slow replies & repeated FAQ answers",
    bestFor: ["Service businesses", "Sales teams", "E-commerce stores", "Agencies"],
    topBarClass: "from-[#0D0F12] via-[#3A4D00] to-[#A7C900]",
    tintClass: "border-[#D8E79A] bg-[#F5FBE0] text-[#354400]",
    iconChipClass: "border-[#D8E79A] bg-[#F5FBE0] text-[#354400]",
    accentTextClass: "text-[#465A00]",
    accentDotClass: "bg-[#8DAD00]",
  },
  reception: {
    simpleLabel: "Handles calls & appointments",
    painQuestion: "Missing calls & losing bookings?",
    replaces: "Phone tag & manual calendar back-and-forth",
    bestFor: ["Clinics & studios", "Salons & wellness", "Consultancies", "Real estate"],
    topBarClass: "from-slate-900 via-sky-700 to-sky-400",
    tintClass: "border-sky-200 bg-sky-50 text-sky-900",
    iconChipClass: "border-sky-200 bg-sky-50 text-sky-700",
    accentTextClass: "text-sky-700",
    accentDotClass: "bg-sky-500",
  },
  automate: {
    simpleLabel: "Handles repetitive office tasks",
    painQuestion: "Stuck copying data between apps?",
    replaces: "Manual spreadsheets, reminders & handoffs",
    bestFor: ["Operations teams", "Growing agencies", "B2B sales", "Admin teams"],
    topBarClass: "from-slate-900 via-amber-600 to-amber-400",
    tintClass: "border-amber-200 bg-amber-50 text-amber-900",
    iconChipClass: "border-amber-200 bg-amber-50 text-amber-700",
    accentTextClass: "text-amber-700",
    accentDotClass: "bg-amber-500",
  },
  insights: {
    simpleLabel: "Turns data into clear answers",
    painQuestion: "Unsure what is actually working?",
    replaces: "Messy weekly spreadsheet reports",
    bestFor: ["Founders & owners", "Operations leads", "Marketing teams", "Client reporting"],
    topBarClass: "from-slate-900 via-indigo-700 to-indigo-400",
    tintClass: "border-indigo-200 bg-indigo-50 text-indigo-900",
    iconChipClass: "border-indigo-200 bg-indigo-50 text-indigo-700",
    accentTextClass: "text-indigo-700",
    accentDotClass: "bg-indigo-500",
  },
  generic: {
    simpleLabel: "Simplifies everyday operations",
    painQuestion: "Need a simpler way to work?",
    replaces: "Disconnected manual workflows",
    bestFor: ["Growing businesses", "Operations teams", "Founders"],
    topBarClass: "from-slate-900 via-slate-700 to-slate-400",
    tintClass: "border-slate-200 bg-slate-100 text-slate-800",
    iconChipClass: "border-slate-200 bg-slate-100 text-slate-700",
    accentTextClass: "text-slate-700",
    accentDotClass: "bg-slate-500",
  },
};

export function getProductPresentation(variant: ProductMockupVariant): ProductPresentation {
  return PRESENTATION_BY_VARIANT[variant] ?? PRESENTATION_BY_VARIANT.generic;
}
