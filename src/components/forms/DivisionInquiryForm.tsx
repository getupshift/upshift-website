"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Info,
  Loader2,
} from "lucide-react";
import {
  AI_SOLUTION_OPTIONS,
  AI_USAGE_OPTIONS,
  AUTOMATE_SERVICE_OPTIONS,
  BUDGET_OPTIONS,
  STUDIO_SERVICE_OPTIONS,
  STUDIO_TIMELINE_OPTIONS,
  contactSchema,
} from "@/lib/contact-schema";
import { ALL_DIVISION_LABELS, type SpecializedDivisionId } from "@/lib/divisions";
import { getDisplayContactEmail, siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

type FormStatus =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; referenceId?: string; message: string }
  | { state: "not_configured"; message: string }
  | { state: "error"; message: string };

interface DivisionInquiryFormProps {
  division: SpecializedDivisionId;
  theme: "dark" | "light";
  defaultService?: string;
  sourcePage?: string;
  heading?: string;
  subheading?: string;
  submitLabel?: string;
}

const DIVISION_CONFIG: Record<
  SpecializedDivisionId,
  {
    services: readonly string[];
    serviceLabel: string;
    primaryTextLabel: string;
    primaryTextPlaceholder: string;
    defaultSubmit: string;
    defaultHeading: string;
    defaultSubheading: string;
  }
> = {
  studio: {
    services: STUDIO_SERVICE_OPTIONS,
    serviceLabel: "Service Required *",
    primaryTextLabel: "Project Description *",
    primaryTextPlaceholder:
      "Tell us about your website or product goals, pages needed, or what you'd like to improve.",
    defaultSubmit: "Start a Project",
    defaultHeading: "Start a Studio Project.",
    defaultSubheading:
      "Share a brief overview of what you want to build or redesign. Every enquiry goes straight into our CRM tagged to UPSHIFT Studio.",
  },
  automate: {
    services: AUTOMATE_SERVICE_OPTIONS,
    serviceLabel: "Automation Requirement *",
    primaryTextLabel: "Business Problem *",
    primaryTextPlaceholder:
      "Describe the repetitive task, lead handoff, or bottleneck you want to simplify.",
    defaultSubmit: "Automate My Business",
    defaultHeading: "Book an Automation Consultation.",
    defaultSubheading:
      "Tell us which manual processes slow your team down. Your enquiry routes straight to our team tagged to UPSHIFT Automate.",
  },
  ai: {
    services: AI_SOLUTION_OPTIONS,
    serviceLabel: "AI Solution Required *",
    primaryTextLabel: "Requirements *",
    primaryTextPlaceholder:
      "Share what customer conversations, support flows, or booking requests you want AI assistance for.",
    defaultSubmit: "Request an AI Demo",
    defaultHeading: "Request an AI Demo.",
    defaultSubheading:
      "Pick the assistant or product you want to explore. We'll follow up with an honest walkthrough and setup requirements tagged to UPSHIFT AI.",
  },
};

export function DivisionInquiryForm({
  division,
  theme,
  defaultService,
  sourcePage,
  heading,
  subheading,
  submitLabel,
}: DivisionInquiryFormProps) {
  const cfg = DIVISION_CONFIG[division];
  const isLight = theme === "light";
  const isSage = isLight && division === "automate";

  const matchedDefault =
    defaultService &&
    cfg.services.find((s) => s.toLowerCase() === defaultService.toLowerCase());
  const initialService = matchedDefault ?? cfg.services[0];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [service, setService] = useState<string>(initialService);
  const [budget, setBudget] = useState<string>(BUDGET_OPTIONS[0]);
  const [timeline, setTimeline] = useState<string>(STUDIO_TIMELINE_OPTIONS[0]);
  const [existingTools, setExistingTools] = useState("");
  const [expectedUsage, setExpectedUsage] = useState<string>(AI_USAGE_OPTIONS[0]);
  const [description, setDescription] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [website, setWebsite] = useState("");
  const formStartedAtRef = useRef<number | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<FormStatus>({ state: "idle" });

  useEffect(() => {
    formStartedAtRef.current = Date.now();
  }, []);

  const clearError = (key: string) => {
    if (!fieldErrors[key]) return;
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setCompany("");
    setService(initialService);
    setBudget(BUDGET_OPTIONS[0]);
    setTimeline(STUDIO_TIMELINE_OPTIONS[0]);
    setExistingTools("");
    setExpectedUsage(AI_USAGE_OPTIONS[0]);
    setDescription("");
    setAdditionalInfo("");
    setWebsite("");
    formStartedAtRef.current = Date.now();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ state: "idle" });

    const payload = {
      division,
      name,
      businessName: company,
      email,
      phone,
      service,
      budget: division === "studio" ? budget : undefined,
      description,
      timeline: division === "studio" ? timeline : undefined,
      existingTools: division === "automate" ? existingTools : undefined,
      businessProblem: division === "automate" ? description : undefined,
      expectedUsage: division === "ai" ? expectedUsage : undefined,
      additionalInfo:
        division === "automate" || division === "ai" ? additionalInfo : undefined,
      sourcePage: sourcePage || `/${division}`,
      formStartedAt: formStartedAtRef.current ?? undefined,
      website,
    };

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setStatus({
        state: "error",
        message: "Please review the highlighted fields and try again.",
      });
      return;
    }

    setFieldErrors({});
    setStatus({ state: "submitting" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await res.json().catch(() => null)) as
        | {
            ok?: boolean;
            code?: string;
            referenceId?: string;
            message?: string;
            fieldErrors?: Record<string, string>;
          }
        | null;

      if (res.ok && data?.ok) {
        setStatus({
          state: "success",
          referenceId: data.referenceId,
          message:
            data.message ||
            `Thank you — your ${ALL_DIVISION_LABELS[division]} enquiry has been received.`,
        });
        resetForm();
        return;
      }

      if (res.status === 503 || data?.code === "NOT_CONFIGURED") {
        setStatus({
          state: "not_configured",
          message:
            data?.message ||
            "Your enquiry passed validation, but live delivery is not connected in this environment yet.",
        });
        return;
      }

      if (data?.fieldErrors) setFieldErrors(data.fieldErrors);

      setStatus({
        state: "error",
        message:
          data?.message ||
          "We could not submit your enquiry right now. Please try again shortly.",
      });
    } catch {
      setStatus({
        state: "error",
        message:
          "Network error while sending your enquiry. Please check your connection and try again.",
      });
    }
  };

  const labelClass = cn(
    "block text-xs font-medium uppercase tracking-[0.12em]",
    isSage ? "text-[#425448]" : isLight ? "text-slate-600" : "text-ink-muted"
  );

  const inputClass = cn(
    "mt-2 w-full rounded-xl border px-4 py-3 text-sm transition-colors focus:outline-none focus:ring-2",
    isSage
      ? "border-[#CFD9C5] bg-[#F1F5EC] text-[#111A14] placeholder:text-[#6B7E71] focus:border-[#121C15] focus:bg-white focus:ring-[#D1F033]/55"
      : isLight
        ? "border-slate-200 bg-[#F8F9FB] text-slate-950 placeholder:text-slate-400 focus:border-[#0D0F12] focus:bg-white focus:ring-[#D1F033]/50"
        : "border-white/[0.11] bg-[#080908] text-ink placeholder:text-ink-subtle focus:border-lime/65 focus:ring-lime/25"
  );

  const errorTextClass = isLight ? "text-red-700" : "text-red-400";
  const displayEmail = getDisplayContactEmail();
  const idPrefix = `div-inq-${division}`;

  return (
    <div
      className={cn(
        "rounded-[24px] border p-6 sm:p-8 lg:p-10",
        isSage
          ? "border-[#C8D4BD] bg-white text-[#111A14] shadow-[0_20px_56px_-36px_rgba(17,26,20,0.16)]"
          : isLight
            ? "border-slate-200 bg-white text-slate-950 shadow-[0_20px_56px_-36px_rgba(15,23,42,0.16)]"
            : "border-white/[0.1] bg-[#0b0d0c] text-ink"
      )}
    >
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]",
              isLight
                ? "border-[#D8E79A] bg-[#F5FBE0] text-[#354400]"
                : "border-lime/30 bg-lime/[0.08] text-lime"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isLight ? "bg-[#8DAD00]" : "bg-lime"
              )}
            />
            {ALL_DIVISION_LABELS[division]}
          </span>
          <h3
            className={cn(
              "mt-4 font-display text-2xl font-semibold tracking-[-0.028em] sm:text-3xl",
              isLight ? "text-slate-950" : "text-ink"
            )}
          >
            {heading ?? cfg.defaultHeading}
          </h3>
          <p
            className={cn(
              "mt-2 max-w-xl text-sm leading-relaxed",
              isLight ? "text-slate-600" : "text-ink-muted"
            )}
          >
            {subheading ?? cfg.defaultSubheading}
          </p>
        </div>
      </div>

      {status.state === "success" ? (
        <div
          role="status"
          className={cn(
            "rounded-2xl border p-6",
            isLight
              ? "border-[#D8E79A] bg-[#F5FBE0] text-slate-900"
              : "border-lime/35 bg-lime/[0.08] text-ink"
          )}
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              size={22}
              className={cn("mt-0.5 shrink-0", isLight ? "text-[#465A00]" : "text-lime")}
            />
            <div>
              <p className="font-display text-lg font-semibold">Enquiry Received</p>
              <p
                className={cn(
                  "mt-1 text-sm leading-relaxed",
                  isLight ? "text-slate-700" : "text-ink-muted"
                )}
              >
                {status.message}
              </p>
              {status.referenceId ? (
                <p
                  className={cn(
                    "mt-3 font-mono text-xs uppercase tracking-[0.14em]",
                    isLight ? "text-[#354400]" : "text-lime"
                  )}
                >
                  Reference ID: {status.referenceId}
                </p>
              ) : null}
              <button
                type="button"
                onClick={() => setStatus({ state: "idle" })}
                className={cn(
                  "mt-5 inline-flex items-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                  isLight
                    ? "border-slate-300 bg-white text-slate-900 hover:border-slate-900"
                    : "border-white/[0.18] bg-white/[0.04] text-ink hover:border-lime"
                )}
              >
                Send another enquiry
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Honeypot */}
          <div aria-hidden="true" className="hidden">
            <label htmlFor={`${idPrefix}-website`}>Website</label>
            <input
              id={`${idPrefix}-website`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={`${idPrefix}-name`} className={labelClass}>
                Full Name *
              </label>
              <input
                id={`${idPrefix}-name`}
                type="text"
                autoComplete="name"
                required
                placeholder="Your name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError("name");
                }}
                aria-invalid={Boolean(fieldErrors.name)}
                className={inputClass}
              />
              {fieldErrors.name ? (
                <p className={cn("mt-1.5 text-xs", errorTextClass)}>{fieldErrors.name}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor={`${idPrefix}-email`} className={labelClass}>
                Email *
              </label>
              <input
                id={`${idPrefix}-email`}
                type="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError("email");
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                className={inputClass}
              />
              {fieldErrors.email ? (
                <p className={cn("mt-1.5 text-xs", errorTextClass)}>{fieldErrors.email}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor={`${idPrefix}-phone`} className={labelClass}>
                Phone
              </label>
              <input
                id={`${idPrefix}-phone`}
                type="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  clearError("phone");
                }}
                aria-invalid={Boolean(fieldErrors.phone)}
                className={inputClass}
              />
              {fieldErrors.phone ? (
                <p className={cn("mt-1.5 text-xs", errorTextClass)}>{fieldErrors.phone}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor={`${idPrefix}-company`} className={labelClass}>
                Company *
              </label>
              <input
                id={`${idPrefix}-company`}
                type="text"
                autoComplete="organization"
                required
                placeholder="Company or project name"
                value={company}
                onChange={(e) => {
                  setCompany(e.target.value);
                  clearError("businessName");
                }}
                aria-invalid={Boolean(fieldErrors.businessName)}
                className={inputClass}
              />
              {fieldErrors.businessName ? (
                <p className={cn("mt-1.5 text-xs", errorTextClass)}>
                  {fieldErrors.businessName}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className={division === "studio" ? "" : "sm:col-span-2"}>
              <label htmlFor={`${idPrefix}-service`} className={labelClass}>
                {cfg.serviceLabel}
              </label>
              <select
                id={`${idPrefix}-service`}
                value={service}
                onChange={(e) => {
                  setService(e.target.value);
                  clearError("service");
                }}
                className={inputClass}
              >
                {cfg.services.map((opt) => (
                  <option
                    key={opt}
                    value={opt}
                    className={isLight ? "bg-white text-slate-950" : "bg-[#0e100f] text-ink"}
                  >
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {division === "studio" ? (
              <div>
                <label htmlFor={`${idPrefix}-budget`} className={labelClass}>
                  Budget Range (Optional)
                </label>
                <select
                  id={`${idPrefix}-budget`}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className={inputClass}
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#0e100f] text-ink">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          {division === "studio" ? (
            <div>
              <label htmlFor={`${idPrefix}-timeline`} className={labelClass}>
                Timeline (Optional)
              </label>
              <select
                id={`${idPrefix}-timeline`}
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className={inputClass}
              >
                {STUDIO_TIMELINE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#0e100f] text-ink">
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {division === "automate" ? (
            <div>
              <label htmlFor={`${idPrefix}-tools`} className={labelClass}>
                Existing Tools (Optional)
              </label>
              <input
                id={`${idPrefix}-tools`}
                type="text"
                placeholder="e.g. HubSpot, Google Sheets, WhatsApp Business, Slack, Zapier"
                value={existingTools}
                onChange={(e) => setExistingTools(e.target.value)}
                className={inputClass}
              />
            </div>
          ) : null}

          {division === "ai" ? (
            <div>
              <label htmlFor={`${idPrefix}-usage`} className={labelClass}>
                Expected Usage (Optional)
              </label>
              <select
                id={`${idPrefix}-usage`}
                value={expectedUsage}
                onChange={(e) => setExpectedUsage(e.target.value)}
                className={inputClass}
              >
                {AI_USAGE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-white text-slate-950">
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label htmlFor={`${idPrefix}-description`} className={labelClass}>
              {cfg.primaryTextLabel}
            </label>
            <textarea
              id={`${idPrefix}-description`}
              required
              rows={4}
              placeholder={cfg.primaryTextPlaceholder}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearError("description");
              }}
              aria-invalid={Boolean(fieldErrors.description)}
              className={cn(inputClass, "resize-y")}
            />
            {fieldErrors.description ? (
              <p className={cn("mt-1.5 text-xs", errorTextClass)}>
                {fieldErrors.description}
              </p>
            ) : null}
          </div>

          {division === "automate" || division === "ai" ? (
            <div>
              <label htmlFor={`${idPrefix}-additional`} className={labelClass}>
                Additional Information (Optional)
              </label>
              <textarea
                id={`${idPrefix}-additional`}
                rows={2}
                placeholder="Links, preferred call time, or any constraints worth knowing."
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                className={cn(inputClass, "resize-y")}
              />
            </div>
          ) : null}

          {status.state === "error" ? (
            <div
              role="alert"
              className={cn(
                "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs",
                isLight
                  ? "border-red-200 bg-red-50 text-red-800"
                  : "border-red-500/30 bg-red-500/10 text-red-200"
              )}
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{status.message}</span>
            </div>
          ) : null}

          {status.state === "not_configured" ? (
            <div
              role="status"
              className={cn(
                "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs",
                isLight
                  ? "border-slate-300 bg-slate-100 text-slate-700"
                  : "border-white/[0.14] bg-white/[0.04] text-ink-muted"
              )}
            >
              <Info size={15} className="mt-0.5 shrink-0" />
              <span>
                {status.message} You can also email us at{" "}
                <a
                  href={`mailto:${displayEmail}`}
                  className="underline underline-offset-2"
                >
                  {displayEmail}
                </a>
                .
              </span>
            </div>
          ) : null}

          <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <p
              className={cn(
                "max-w-sm text-xs leading-relaxed",
                isLight ? "text-slate-500" : "text-ink-subtle"
              )}
            >
              By submitting, you acknowledge our{" "}
              <Link
                href="/privacy-policy"
                className={cn(
                  "underline underline-offset-2",
                  isLight
                    ? "text-slate-700 hover:text-slate-950"
                    : "text-ink-muted hover:text-lime"
                )}
              >
                Privacy Policy
              </Link>
              . {siteConfig.contact.responseTimeNote}
            </p>

            <button
              type="submit"
              disabled={status.state === "submitting"}
              className="btn-lime inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#D1F033] px-7 py-3 text-sm font-semibold text-[#050505] disabled:opacity-65"
            >
              {status.state === "submitting" ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <span>{submitLabel ?? cfg.defaultSubmit}</span>
                  <ArrowUpRight size={15} />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
