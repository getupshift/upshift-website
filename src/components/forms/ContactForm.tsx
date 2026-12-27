"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, CheckCircle2, Info, Loader2 } from "lucide-react";
import {
  BUDGET_OPTIONS,
  SERVICE_OPTIONS,
  contactSchema,
  type ContactDivision,
  type ContactFormValues,
} from "@/lib/contact-schema";
import { getDisplayContactEmail, siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

type FormStatus =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; referenceId?: string; message: string }
  | { state: "not_configured"; message: string }
  | { state: "error"; message: string };

interface ContactFormProps {
  defaultService?: string;
  defaultDivision?: ContactDivision;
}

export function ContactForm({ defaultService, defaultDivision }: ContactFormProps) {
  const initialService =
    defaultService &&
    SERVICE_OPTIONS.some(
      (opt) => opt.toLowerCase() === defaultService.toLowerCase()
    )
      ? SERVICE_OPTIONS.find(
          (opt) => opt.toLowerCase() === defaultService.toLowerCase()
        )!
      : SERVICE_OPTIONS[0];

  const [values, setValues] = useState<ContactFormValues>({
    division: defaultDivision,
    name: "",
    businessName: "",
    email: "",
    phone: "",
    service: initialService,
    budget: BUDGET_OPTIONS[0],
    description: "",
    sourcePage: "/contact",
    website: "",
  });

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactFormValues, string>>
  >({});
  const [status, setStatus] = useState<FormStatus>({ state: "idle" });

  const updateField = <K extends keyof ContactFormValues>(
    key: K,
    value: ContactFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ state: "idle" });

    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof ContactFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof ContactFormValues | undefined;
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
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
            fieldErrors?: Partial<Record<keyof ContactFormValues, string>>;
          }
        | null;

      if (res.ok && data?.ok) {
        setStatus({
          state: "success",
          referenceId: data.referenceId,
          message:
            data.message ||
            "Your inquiry has been received. We will follow up shortly.",
        });
        setValues({
          name: "",
          businessName: "",
          email: "",
          phone: "",
          service: SERVICE_OPTIONS[0],
          budget: BUDGET_OPTIONS[0],
          description: "",
          website: "",
        });
        return;
      }

      if (res.status === 503 || data?.code === "NOT_CONFIGURED") {
        setStatus({
          state: "not_configured",
          message:
            data?.message ||
            "Your message passed validation, but no live email or webhook delivery backend is connected in this environment yet.",
        });
        return;
      }

      if (data?.fieldErrors) {
        setFieldErrors(data.fieldErrors);
      }

      setStatus({
        state: "error",
        message:
          data?.message ||
          "Something prevented sending your message. Please try again shortly.",
      });
    } catch {
      setStatus({
        state: "error",
        message:
          "Network error while reaching the inquiry endpoint. Please check your connection and try again.",
      });
    }
  };

  const inputBase =
    "mt-2 w-full rounded-xl border border-white/[0.11] bg-[#080908] px-4 py-3.5 text-base text-ink placeholder:text-ink-subtle transition-colors focus:border-lime/65 focus:outline-none focus:ring-1 focus:ring-lime/35 sm:text-sm";

  const displayEmail = getDisplayContactEmail();

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[22px] border border-white/[0.09] bg-[#0b0d0c] p-5 sm:rounded-[26px] sm:p-9 lg:p-10"
      aria-label="Project inquiry form"
    >
      <div className="mb-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
          Project Inquiry
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl">
          Tell us what you&apos;re building.
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          No polished brief required—just a clear starting point.
        </p>
      </div>

      {/* Honeypot anti-spam field */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Leave blank</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website ?? ""}
          onChange={(e) => updateField("website", e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-ink-muted"
          >
            Your name <span className="text-lime">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Alex Sharma"
            value={values.name}
            onChange={(e) => updateField("name", e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "err-name" : undefined}
            className={cn(inputBase, fieldErrors.name && "border-red-400/70")}
          />
          {fieldErrors.name ? (
            <p id="err-name" className="mt-1.5 text-xs text-red-300">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-business"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-ink-muted"
          >
            Business / project name <span className="text-lime">*</span>
          </label>
          <input
            id="contact-business"
            name="businessName"
            type="text"
            autoComplete="organization"
            required
            placeholder="Acme Studio"
            value={values.businessName}
            onChange={(e) => updateField("businessName", e.target.value)}
            aria-invalid={Boolean(fieldErrors.businessName)}
            aria-describedby={fieldErrors.businessName ? "err-business" : undefined}
            className={cn(inputBase, fieldErrors.businessName && "border-red-400/70")}
          />
          {fieldErrors.businessName ? (
            <p id="err-business" className="mt-1.5 text-xs text-red-300">
              {fieldErrors.businessName}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-ink-muted"
          >
            Email address <span className="text-lime">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@company.com"
            value={values.email}
            onChange={(e) => updateField("email", e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "err-email" : undefined}
            className={cn(inputBase, fieldErrors.email && "border-red-400/70")}
          />
          {fieldErrors.email ? (
            <p id="err-email" className="mt-1.5 text-xs text-red-300">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-ink-muted"
          >
            Phone number <span className="text-ink-subtle">(optional)</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 98XXX XXXXX"
            value={values.phone ?? ""}
            onChange={(e) => updateField("phone", e.target.value)}
            className={inputBase}
          />
        </div>

        <div>
          <label
            htmlFor="contact-service"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-ink-muted"
          >
            Service interested in <span className="text-lime">*</span>
          </label>
          <select
            id="contact-service"
            name="service"
            value={values.service}
            onChange={(e) => updateField("service", e.target.value)}
            className={cn(inputBase, "appearance-none")}
          >
            {SERVICE_OPTIONS.map((opt) => (
              <option key={opt} value={opt} className="bg-[#0b0d0c] text-ink">
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-budget"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-ink-muted"
          >
            Estimated budget <span className="text-ink-subtle">(optional)</span>
          </label>
          <select
            id="contact-budget"
            name="budget"
            value={values.budget ?? BUDGET_OPTIONS[0]}
            onChange={(e) => updateField("budget", e.target.value)}
            className={cn(inputBase, "appearance-none")}
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt} className="bg-[#0b0d0c] text-ink">
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="contact-description"
          className="block text-xs font-medium uppercase tracking-[0.12em] text-ink-muted"
        >
          Project description <span className="text-lime">*</span>
        </label>
        <textarea
          id="contact-description"
          name="description"
          rows={5}
          required
          placeholder="Tell us about your business, what feels outdated or manual today, and what success would look like."
          value={values.description}
          onChange={(e) => updateField("description", e.target.value)}
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={fieldErrors.description ? "err-desc" : undefined}
          className={cn(inputBase, "resize-y", fieldErrors.description && "border-red-400/70")}
        />
        {fieldErrors.description ? (
          <p id="err-desc" className="mt-1.5 text-xs text-red-300">
            {fieldErrors.description}
          </p>
        ) : null}
      </div>

      {/* Live Status Alerts — Strictly Honest States */}
      <div aria-live="polite" className="mt-6">
        {status.state === "success" ? (
          <div className="flex items-start gap-3 rounded-2xl border border-lime/35 bg-lime/[0.08] p-4 text-sm text-ink">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-lime" />
            <div>
              <p className="font-medium text-ink">Inquiry delivered.</p>
              <p className="mt-1 text-ink-muted">{status.message}</p>
              {status.referenceId ? (
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
                  Reference: {status.referenceId}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        {status.state === "not_configured" ? (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/[0.07] p-4 text-sm text-ink">
            <Info size={18} className="mt-0.5 shrink-0 text-amber-300" />
            <div>
              <p className="font-medium text-amber-100">
                Inquiry validated — live delivery backend not connected yet.
              </p>
              <p className="mt-1 leading-relaxed text-amber-100/80">
                {status.message} We never show a fake success message when no
                email or webhook provider is configured.
              </p>
              <p className="mt-2 font-mono text-[11px] text-amber-200/90">
                Email us directly at{" "}
                <a
                  href={`mailto:${displayEmail}`}
                  className="underline decoration-amber-300/60 underline-offset-2"
                >
                  {displayEmail}
                </a>{" "}
                or call{" "}
                <a
                  href={`tel:${(siteConfig.contact.phone ?? "").replace(/\s+/g, "")}`}
                  className="underline decoration-amber-300/60 underline-offset-2"
                >
                  {siteConfig.contact.phone}
                </a>
                .
              </p>
            </div>
          </div>
        ) : null}

        {status.state === "error" ? (
          <div className="flex items-start gap-3 rounded-2xl border border-red-400/35 bg-red-400/[0.08] p-4 text-sm text-red-100">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-300" />
            <p>{status.message}</p>
          </div>
        ) : null}
      </div>

      {/* Submit + Privacy Note */}
      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status.state === "submitting"}
          className="btn-lime inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-lime px-8 py-4 text-sm font-semibold text-[#050505] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
        >
          {status.state === "submitting" ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Sending inquiry...
            </>
          ) : (
            <>
              Send Project Inquiry
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </>
          )}
        </button>

        <p className="max-w-xs text-xs leading-relaxed text-ink-subtle">
          Please avoid sharing sensitive credentials or ID numbers. Read how we
          handle data in our{" "}
          <Link
            href="/privacy-policy"
            className="text-ink-muted underline decoration-white/25 underline-offset-4 transition-colors hover:text-lime"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
