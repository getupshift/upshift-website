"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { waitlistSchema } from "@/lib/demo-request-schema";

interface WaitlistFormProps {
  productSlug: string;
  productName: string;
  sourcePage?: string;
}

type WaitlistState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; message: string }
  | { kind: "error"; message: string };

export function WaitlistForm({
  productSlug,
  productName,
  sourcePage,
}: WaitlistFormProps) {
  const formStartedAtRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    formStartedAtRef.current = Date.now();
  }, []);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<WaitlistState>({ kind: "idle" });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setStatus({ kind: "idle" });

    const parsed = waitlistSchema.safeParse({
      email,
      name,
      company,
      productSlug,
      productName,
      consentAccepted,
      sourcePage: sourcePage || `/products/${productSlug}`,
      website,
      formStartedAt: formStartedAtRef.current,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your details.");
      return;
    }

    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
      } | null;

      if (res.ok && data?.ok) {
        setStatus({
          kind: "success",
          message:
            data.message ||
            `You're on the early-access list for ${productName}.`,
        });
        setEmail("");
        setName("");
        setCompany("");
        setConsentAccepted(false);
        formStartedAtRef.current = Date.now();
        return;
      }

      setStatus({
        kind: "error",
        message:
          data?.message || "Could not complete early-access signup right now.",
      });
    } catch {
      setStatus({
        kind: "error",
        message: "Network error. Please try again shortly.",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-slate-200 bg-slate-50/80 p-6 sm:p-7"
      aria-label={`Join early access waitlist for ${productName}`}
    >
      <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-slate-500">
        Early Access Waitlist
      </p>
      <h3 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.02em] text-slate-950">
        Get notified when {productName} opens.
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
        Leave your work email for honest rollout updates and preview invitations—no
        marketing blasts.
      </p>

      {/* Honeypot */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`wl-hp-${productSlug}`}>Leave blank</label>
        <input
          id={`wl-hp-${productSlug}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          placeholder="Your name (optional)"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
        />
        <input
          type="text"
          placeholder="Company (optional)"
          autoComplete="organization"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
        />
      </div>

      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
        <input
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
        />
        <button
          type="submit"
          disabled={status.kind === "submitting"}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0D0F12] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
        >
          {status.kind === "submitting" ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <>
              Join Waitlist
              <ArrowRight size={14} />
            </>
          )}
        </button>
      </div>

      <label className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-500 cursor-pointer">
        <input
          type="checkbox"
          checked={consentAccepted}
          onChange={(e) => setConsentAccepted(e.target.checked)}
          className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-slate-300 accent-[#0D0F12]"
        />
        <span>
          I consent to receiving early-access updates for {productName} per the{" "}
          <Link
            href="/privacy-policy"
            className="text-slate-700 underline decoration-slate-300 underline-offset-2"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      {error ? (
        <p className="mt-2.5 text-xs text-red-600">{error}</p>
      ) : null}

      <div aria-live="polite" className="mt-3">
        {status.kind === "success" ? (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
            <span>{status.message}</span>
          </div>
        ) : null}
        {status.kind === "error" ? (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
            <AlertCircle size={14} className="mt-0.5 shrink-0 text-red-600" />
            <span>{status.message}</span>
          </div>
        ) : null}
      </div>
    </form>
  );
}
