"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import {
  demoRequestSchema,
  PREFERRED_CONTACT_OPTIONS,
  type DemoRequestFormValues,
  type PreferredContactValue,
} from "@/lib/demo-request-schema";
import { cn } from "@/lib/cn";

export interface ProductOption {
  slug: string;
  name: string;
}

interface DemoRequestFormProps {
  products: ProductOption[];
  defaultProductSlug?: string;
  sourcePage?: string;
  heading?: string;
  subheading?: string;
}

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; referenceId?: string; message: string }
  | { kind: "error"; message: string };

export function DemoRequestForm({
  products,
  defaultProductSlug,
  sourcePage,
  heading = "Request a Demo",
  subheading = "Share a few details about your team and workflows. We'll follow up using your preferred contact method.",
}: DemoRequestFormProps) {
  const defaultProduct =
    (defaultProductSlug
      ? products.find((p) => p.slug === defaultProductSlug)
      : undefined) ??
    products[0] ?? { slug: "general", name: "UPSHIFT Product Suite" };

  const formStartedAtRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    formStartedAtRef.current = Date.now();
  }, []);

  const [values, setValues] = useState<DemoRequestFormValues>({
    name: "",
    businessEmail: "",
    company: "",
    productSlug: defaultProduct.slug,
    productName: defaultProduct.name,
    requirements: "",
    preferredContactMethod: "email",
    contactDetail: "",
    consentAccepted: false,
    sourcePage: sourcePage || "/products",
    website: "",
  });

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof DemoRequestFormValues, string>>
  >({});
  const [status, setStatus] = useState<SubmitState>({ kind: "idle" });

  const update = <K extends keyof DemoRequestFormValues>(
    key: K,
    value: DemoRequestFormValues[K]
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

  const handleProductChange = (slug: string) => {
    if (slug === "suite") {
      setValues((prev) => ({
        ...prev,
        productSlug: "",
        productName: "Full UPSHIFT Product Suite",
      }));
      return;
    }
    const found = products.find((p) => p.slug === slug);
    setValues((prev) => ({
      ...prev,
      productSlug: found?.slug ?? slug,
      productName: found?.name ?? slug,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ kind: "idle" });

    const candidate = { ...values, formStartedAt: formStartedAtRef.current };
    const parsed = demoRequestSchema.safeParse(candidate);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof DemoRequestFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof DemoRequestFormValues | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setStatus({
        kind: "error",
        message: "Please review the highlighted fields and try again.",
      });
      return;
    }

    setFieldErrors({});
    setStatus({ kind: "submitting" });

    try {
      const res = await fetch("/api/demo-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        referenceId?: string;
        message?: string;
        fieldErrors?: Partial<Record<keyof DemoRequestFormValues, string>>;
      } | null;

      if (res.ok && data?.ok) {
        setStatus({
          kind: "success",
          referenceId: data.referenceId,
          message:
            data.message ||
            "Thank you — your demo request has been received. Our team will reach out shortly.",
        });
        formStartedAtRef.current = Date.now();
        setValues({
          name: "",
          businessEmail: "",
          company: "",
          productSlug: defaultProduct.slug,
          productName: defaultProduct.name,
          requirements: "",
          preferredContactMethod: "email",
          contactDetail: "",
          consentAccepted: false,
          sourcePage: sourcePage || "/products",
          website: "",
        });
        return;
      }

      if (data?.fieldErrors) setFieldErrors(data.fieldErrors);
      setStatus({
        kind: "error",
        message:
          data?.message ||
          "We could not submit your demo request right now. Please try again shortly.",
      });
    } catch {
      setStatus({
        kind: "error",
        message:
          "Network error while submitting your request. Please check your connection and try again.",
      });
    }
  };

  const needsContactDetail =
    values.preferredContactMethod === "phone" ||
    values.preferredContactMethod === "whatsapp";

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_64px_-36px_rgba(15,23,42,0.18)] sm:p-9"
      aria-label="Request a product demo"
    >
      <div className="mb-7">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#4E6300]">
          Product Demo &amp; Walkthrough
        </p>
        <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.025em] text-slate-950 sm:text-3xl">
          {heading}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{subheading}</p>
      </div>

      {/* Honeypot spam trap */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="demo-website-hp">Leave this field empty</label>
        <input
          id="demo-website-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website ?? ""}
          onChange={(e) => update("website", e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="demo-name" className="block text-xs font-medium text-slate-700">
            Full name <span className="text-slate-950">*</span>
          </label>
          <input
            id="demo-name"
            type="text"
            autoComplete="name"
            required
            placeholder="Alex Sharma"
            value={values.name}
            onChange={(e) => update("name", e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            className={cn(inputClass, fieldErrors.name && "border-red-400 focus:border-red-500")}
          />
          {fieldErrors.name ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="demo-email" className="block text-xs font-medium text-slate-700">
            Business email <span className="text-slate-950">*</span>
          </label>
          <input
            id="demo-email"
            type="email"
            autoComplete="email"
            required
            placeholder="alex@company.com"
            value={values.businessEmail}
            onChange={(e) => update("businessEmail", e.target.value)}
            aria-invalid={Boolean(fieldErrors.businessEmail)}
            className={cn(
              inputClass,
              fieldErrors.businessEmail && "border-red-400 focus:border-red-500"
            )}
          />
          {fieldErrors.businessEmail ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.businessEmail}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="demo-company" className="block text-xs font-medium text-slate-700">
            Company <span className="text-slate-950">*</span>
          </label>
          <input
            id="demo-company"
            type="text"
            autoComplete="organization"
            required
            placeholder="Acme Operations"
            value={values.company}
            onChange={(e) => update("company", e.target.value)}
            aria-invalid={Boolean(fieldErrors.company)}
            className={cn(inputClass, fieldErrors.company && "border-red-400 focus:border-red-500")}
          />
          {fieldErrors.company ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.company}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="demo-product" className="block text-xs font-medium text-slate-700">
            Product of interest <span className="text-slate-950">*</span>
          </label>
          <select
            id="demo-product"
            value={values.productSlug || "suite"}
            onChange={(e) => handleProductChange(e.target.value)}
            className={inputClass}
          >
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
            <option value="suite">Full UPSHIFT Product Suite</option>
          </select>
        </div>

        <div className={cn(needsContactDetail ? "" : "sm:col-span-2")}>
          <span className="block text-xs font-medium text-slate-700">
            Preferred contact method <span className="text-slate-950">*</span>
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PREFERRED_CONTACT_OPTIONS.map((opt) => {
              const active = values.preferredContactMethod === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    update("preferredContactMethod", opt.value as PreferredContactValue)
                  }
                  aria-pressed={active}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs font-medium transition-all",
                    active
                      ? "border-[#0D0F12] bg-[#0D0F12] text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {needsContactDetail ? (
          <div>
            <label htmlFor="demo-contact-detail" className="block text-xs font-medium text-slate-700">
              {values.preferredContactMethod === "whatsapp" ? "WhatsApp number" : "Phone number"}
            </label>
            <input
              id="demo-contact-detail"
              type="tel"
              placeholder="+91 98XXX XXXXX"
              value={values.contactDetail ?? ""}
              onChange={(e) => update("contactDetail", e.target.value)}
              className={inputClass}
            />
          </div>
        ) : null}
      </div>

      <div className="mt-5">
        <label htmlFor="demo-requirements" className="block text-xs font-medium text-slate-700">
          Requirements &amp; use case <span className="text-slate-950">*</span>
        </label>
        <textarea
          id="demo-requirements"
          rows={4}
          required
          placeholder="Tell us about the workflow, volume, or integrations you're looking to streamline."
          value={values.requirements}
          onChange={(e) => update("requirements", e.target.value)}
          aria-invalid={Boolean(fieldErrors.requirements)}
          className={cn(
            inputClass,
            "resize-y",
            fieldErrors.requirements && "border-red-400 focus:border-red-500"
          )}
        />
        {fieldErrors.requirements ? (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.requirements}</p>
        ) : null}
      </div>

      <div className="mt-5">
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={values.consentAccepted}
            onChange={(e) => update("consentAccepted", e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#0D0F12]"
          />
          <span>
            I agree to UPSHIFT storing and using these details solely to respond to my demo
            request in accordance with the{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-900"
            >
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {fieldErrors.consentAccepted ? (
          <p className="mt-1.5 text-xs text-red-600">{fieldErrors.consentAccepted}</p>
        ) : null}
      </div>

      <div aria-live="polite" className="mt-5">
        {status.kind === "success" ? (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">Demo request received.</p>
              <p className="mt-0.5 text-emerald-800">{status.message}</p>
              {status.referenceId ? (
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-emerald-700">
                  Reference: {status.referenceId}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        {status.kind === "error" ? (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
            <p>{status.message}</p>
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status.kind === "submitting"}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#D1F033] px-7 py-3 text-sm font-semibold text-[#050505] shadow-[0_10px_28px_-12px_rgba(152,180,16,0.65)] transition-all hover:bg-[#e0f95a] hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-65"
        >
          {status.kind === "submitting" ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Sending request...
            </>
          ) : (
            <>
              Submit Demo Request
              <ArrowUpRight size={16} />
            </>
          )}
        </button>

        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck size={14} className="text-slate-400" />
          Protected submission · No spam
        </p>
      </div>
    </form>
  );
}
