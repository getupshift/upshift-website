"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Info,
  Loader2,
} from "lucide-react";
import {
  CONSULTATION_CHIPS,
  consultationSchema,
} from "@/lib/contact-schema";
import { cn } from "@/lib/cn";

type CardStatus =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; referenceId?: string; message: string }
  | { state: "not_configured"; message: string }
  | { state: "error"; message: string };

export function ConsultationCard() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([]);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    needs?: string;
  }>({});
  const [status, setStatus] = useState<CardStatus>({ state: "idle" });

  const toggleChip = (chip: string) => {
    setSelectedNeeds((prev) =>
      prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip]
    );
    if (errors.needs) {
      setErrors((prev) => ({ ...prev, needs: undefined }));
    }
    if (status.state !== "idle") {
      setStatus({ state: "idle" });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ state: "idle" });

    const parsed = consultationSchema.safeParse({
      type: "consultation" as const,
      name,
      phone,
      needs: selectedNeeds,
      website,
    });

    if (!parsed.success) {
      const next: { name?: string; phone?: string; needs?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name" && !next.name) next.name = issue.message;
        if (key === "phone" && !next.phone) next.phone = issue.message;
        if (key === "needs" && !next.needs) next.needs = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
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
            fieldErrors?: { name?: string; phone?: string; needs?: string };
          }
        | null;

      if (res.ok && data?.ok) {
        setStatus({
          state: "success",
          referenceId: data.referenceId,
          message: data.message || "We received your request and will reply soon.",
        });
        setName("");
        setPhone("");
        setSelectedNeeds([]);
        return;
      }

      if (res.status === 503 || data?.code === "NOT_CONFIGURED") {
        setStatus({
          state: "not_configured",
          message:
            data?.message ||
            "Your request passed validation, but no live email or webhook backend is connected yet.",
        });
        return;
      }

      if (data?.fieldErrors) {
        setErrors(data.fieldErrors);
      }
      setStatus({
        state: "error",
        message:
          data?.message || "Could not send your request. Please try again.",
      });
    } catch {
      setStatus({
        state: "error",
        message: "Network error reaching the server. Please try again.",
      });
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-[500px] overflow-hidden rounded-[22px] border border-white/[0.12] bg-[#0b0d0c] p-5 shadow-[0_28px_70px_-28px_rgba(0,0,0,0.92)] sm:rounded-[28px] sm:p-8 lg:ml-auto lg:mr-0">
      {/* Subtle electric chartreuse top accent line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-40px] top-[-60px] h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.1)_0%,transparent_70%)]"
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-10"
        aria-label="Free consultation request"
      >
        <h2 className="font-display text-[1.5rem] font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-[1.85rem]">
          Get a free consultation
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Tell us what you need. We reply with a clear plan and quote.
        </p>

        {/* Anti-spam honeypot */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="consult-website">Leave blank</label>
          <input
            id="consult-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        {/* Name */}
        <div className="mt-6">
          <label
            htmlFor="consult-name"
            className="block text-[13px] font-medium text-ink"
          >
            Name
          </label>
          <input
            id="consult-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "consult-err-name" : undefined}
            className={cn(
              "mt-2 w-full rounded-xl border border-white/[0.12] bg-[#060706] px-4 py-3 text-base text-ink placeholder:text-ink-subtle transition-colors focus:border-lime/70 focus:outline-none focus:ring-1 focus:ring-lime/35 sm:text-sm",
              errors.name && "border-red-400/70"
            )}
          />
          {errors.name ? (
            <p id="consult-err-name" className="mt-1.5 text-xs text-red-300">
              {errors.name}
            </p>
          ) : null}
        </div>

        {/* Phone or WhatsApp */}
        <div className="mt-4">
          <label
            htmlFor="consult-phone"
            className="block text-[13px] font-medium text-ink"
          >
            Phone or WhatsApp
          </label>
          <input
            id="consult-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "consult-err-phone" : undefined}
            className={cn(
              "mt-2 w-full rounded-xl border border-white/[0.12] bg-[#060706] px-4 py-3 text-base text-ink placeholder:text-ink-subtle transition-colors focus:border-lime/70 focus:outline-none focus:ring-1 focus:ring-lime/35 sm:text-sm",
              errors.phone && "border-red-400/70"
            )}
          />
          {errors.phone ? (
            <p id="consult-err-phone" className="mt-1.5 text-xs text-red-300">
              {errors.phone}
            </p>
          ) : null}
        </div>

        {/* Multi-select Needs Chips */}
        <fieldset className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <legend className="text-[13px] font-medium text-ink">
              What do you need?
            </legend>
            {selectedNeeds.length > 0 ? (
              <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-lime">
                {selectedNeeds.length} selected
              </span>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                Select multiple
              </span>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {CONSULTATION_CHIPS.map((chip) => {
              const selected = selectedNeeds.includes(chip);
              return (
                <button
                  key={chip}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleChip(chip)}
                  className={cn(
                    "inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-all duration-150 focus-visible:outline-lime",
                    selected
                      ? "border-lime bg-lime text-[#050505] shadow-[0_0_18px_rgba(209,240,51,0.22)]"
                      : "border-white/[0.15] bg-[#060706] text-ink/85 hover:border-lime/45 hover:text-ink"
                  )}
                >
                  {selected ? (
                    <Check size={13} strokeWidth={2.8} className="shrink-0" />
                  ) : null}
                  <span>{chip}</span>
                </button>
              );
            })}
          </div>
          {errors.needs ? (
            <p className="mt-2 text-xs text-red-300">{errors.needs}</p>
          ) : null}
        </fieldset>

        {/* Honest Status Messages */}
        <div aria-live="polite">
          {status.state === "success" ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-lime/35 bg-lime/[0.08] p-3.5 text-xs leading-relaxed text-ink">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-lime" />
              <div>
                <p className="font-medium">Request received.</p>
                <p className="mt-0.5 text-ink-muted">{status.message}</p>
                {status.referenceId ? (
                  <p className="mt-1 font-mono text-[10.5px] text-lime">
                    Ref: {status.referenceId}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {status.state === "not_configured" ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-400/[0.07] p-3.5 text-xs leading-relaxed text-amber-100">
              <Info size={15} className="mt-0.5 shrink-0 text-amber-300" />
              <div>
                <p className="font-medium text-amber-100">
                  Validated — live delivery not connected yet.
                </p>
                <p className="mt-0.5 text-amber-100/80">
                  Reach us directly at{" "}
                  <a
                    href="mailto:getupshift1@gmail.com"
                    className="underline decoration-amber-300/60 underline-offset-2 hover:text-amber-50"
                  >
                    getupshift1@gmail.com
                  </a>{" "}
                  or{" "}
                  <a
                    href="tel:+916289056881"
                    className="underline decoration-amber-300/60 underline-offset-2 hover:text-amber-50"
                  >
                    +91 62890 56881
                  </a>
                  .
                </p>
              </div>
            </div>
          ) : null}

          {status.state === "error" ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-400/[0.08] p-3.5 text-xs leading-relaxed text-red-100">
              <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-300" />
              <p>{status.message}</p>
            </div>
          ) : null}
        </div>

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={status.state === "submitting"}
          className="btn-lime mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-lime px-6 py-3.5 text-[15px] font-semibold text-[#050505] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {status.state === "submitting" ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <span>Get my free plan</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </>
          )}
        </button>

        {/* Honest Privacy Reassurance */}
        <p className="mt-4 text-center text-xs text-ink-subtle">
          Your details are never sold.{" "}
          <Link
            href="/privacy-policy"
            className="text-ink-muted underline decoration-white/20 underline-offset-4 transition-colors hover:text-lime"
          >
            Privacy Policy
          </Link>
        </p>
      </form>
    </div>
  );
}
