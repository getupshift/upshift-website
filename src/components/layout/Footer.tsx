"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { siteConfig, getDisplayContactEmail } from "@/config/site";
import { DIVISION_META, SPECIALIZED_DIVISIONS, isAutomateRoute, isLightRoute } from "@/lib/divisions";
import { cn } from "@/lib/cn";

const COMPANY_LINKS = [
  { label: "About", href: "/about" },
  { label: "Work", href: "/work" },
  { label: "Products", href: "/products" },
  { label: "Insights", href: "/insights" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

export function Footer() {
  const pathname = usePathname();
  const isLight = isLightRoute(pathname);
  const isSage = isAutomateRoute(pathname);
  const displayEmail = getDisplayContactEmail();
  const hasRealEmail = Boolean(siteConfig.contact.email);
  const configuredSocials = siteConfig.social.filter((s) => Boolean(s.href));

  return (
    <footer
      className={cn(
        "relative overflow-hidden border-t",
        isSage
          ? "border-[#CFD9C5] bg-[#E6ECE0] text-[#111A14]"
          : isLight
            ? "border-slate-200 bg-white text-slate-950"
            : "border-white/[0.08] bg-[#050505] text-ink"
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent",
          isLight ? "via-[#A7C900]/55" : "via-lime/35"
        )}
      />

      <div className="mx-auto w-full px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-14 sm:px-8 sm:pb-12 sm:pt-20 lg:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 space-y-5 lg:col-span-4 lg:space-y-6">
            <Link
              href="/"
              className="inline-flex items-center gap-3"
              aria-label={`${siteConfig.name} home`}
            >
              {isLight ? (
                <span
                  className={cn(
                    "inline-flex h-9 items-center justify-center rounded-lg px-2.5",
                    isSage ? "bg-[#121C15]" : "bg-[#0D0F12]"
                  )}
                >
                  <BrandMark height={15} />
                </span>
              ) : (
                <BrandMark height={22} />
              )}
              <span className="font-display text-xl font-bold italic tracking-[0.04em]">
                {siteConfig.name}
              </span>
            </Link>

            <p
              className={cn(
                "max-w-sm text-sm leading-relaxed",
                isLight ? "text-slate-600" : "text-ink-muted"
              )}
            >
              Three specialized divisions operating under one brand—helping businesses
              build digital presence, simplify operations, and deploy practical AI.
            </p>

            <p
              className={cn(
                "font-mono text-xs font-semibold uppercase tracking-[0.18em]",
                isLight ? "text-[#465A00]" : "text-lime"
              )}
            >
              {siteConfig.tagline}
            </p>

            <div className="pt-1">
              <Link
                href="/contact?intent=start-project"
                className={cn(
                  "group inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-200",
                  isLight
                    ? "border-slate-300 bg-[#F8F9FB] text-slate-950 hover:border-[#0D0F12] hover:bg-[#F5FBE0]"
                    : "border-white/[0.14] bg-white/[0.03] text-ink hover:border-lime/50 hover:bg-lime/[0.07]"
                )}
              >
                Start a Project
                <ArrowUpRight
                  size={15}
                  className={cn(
                    "transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                    isLight ? "text-[#465A00]" : "text-lime"
                  )}
                />
              </Link>
            </div>
          </div>

          {/* Division Links */}
          <div className="col-span-1 lg:col-span-3">
            <h3
              className={cn(
                "mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] sm:mb-5",
                isLight ? "text-slate-500" : "text-ink-subtle"
              )}
            >
              Divisions
            </h3>
            <ul className="space-y-3.5">
              {SPECIALIZED_DIVISIONS.map((id) => {
                const meta = DIVISION_META[id];
                return (
                  <li key={id}>
                    <Link href={meta.href} className="group block">
                      <span
                        className={cn(
                          "text-sm font-semibold transition-colors",
                          isLight
                            ? "text-slate-900 group-hover:text-[#465A00]"
                            : "text-ink group-hover:text-lime"
                        )}
                      >
                        {meta.name}
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 block text-xs",
                          isLight ? "text-slate-500" : "text-ink-subtle"
                        )}
                      >
                        {meta.tagline}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Company Links */}
          <div className="col-span-1 lg:col-span-2">
            <h3
              className={cn(
                "mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] sm:mb-5",
                isLight ? "text-slate-500" : "text-ink-subtle"
              )}
            >
              Company
            </h3>
            <ul className="space-y-2.5 sm:space-y-3">
              {COMPANY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "text-sm transition-colors duration-200",
                      isLight
                        ? "text-slate-600 hover:text-slate-950"
                        : "text-ink-muted hover:text-ink"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/services"
                  className={cn(
                    "text-sm transition-colors duration-200",
                    isLight
                      ? "text-slate-600 hover:text-slate-950"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  All Services
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect & Social */}
          <div className="col-span-2 lg:col-span-3">
            <h3
              className={cn(
                "mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] sm:mb-5",
                isLight ? "text-slate-500" : "text-ink-subtle"
              )}
            >
              Connect
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <p
                  className={cn(
                    "text-[11px] uppercase tracking-[0.14em]",
                    isLight ? "text-slate-400" : "text-ink-subtle"
                  )}
                >
                  Email
                </p>
                {hasRealEmail ? (
                  <a
                    href={`mailto:${displayEmail}`}
                    className={cn(
                      "mt-1 inline-block transition-colors",
                      isLight
                        ? "text-slate-900 hover:text-[#465A00]"
                        : "text-ink hover:text-lime"
                    )}
                  >
                    {displayEmail}
                  </a>
                ) : (
                  <p className="mt-1 font-mono text-xs">{displayEmail}</p>
                )}
              </div>

              <div>
                <p
                  className={cn(
                    "text-[11px] uppercase tracking-[0.14em]",
                    isLight ? "text-slate-400" : "text-ink-subtle"
                  )}
                >
                  Phone
                </p>
                {siteConfig.contact.phone ? (
                  <a
                    href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                    className={cn(
                      "mt-1 inline-block transition-colors",
                      isLight
                        ? "text-slate-900 hover:text-[#465A00]"
                        : "text-ink hover:text-lime"
                    )}
                  >
                    {siteConfig.contact.phone}
                  </a>
                ) : (
                  <p className="mt-1 font-mono text-xs">
                    {siteConfig.contact.phonePlaceholder}
                  </p>
                )}
              </div>

              <div className="pt-2">
                <p
                  className={cn(
                    "mb-2 text-[11px] uppercase tracking-[0.14em]",
                    isLight ? "text-slate-400" : "text-ink-subtle"
                  )}
                >
                  Social
                </p>
                {configuredSocials.length > 0 ? (
                  <div className="flex flex-wrap gap-3">
                    {configuredSocials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "inline-flex items-center gap-1 text-sm transition-colors",
                          isLight
                            ? "text-slate-600 hover:text-[#465A00]"
                            : "text-ink-muted hover:text-lime"
                        )}
                      >
                        {s.label}
                        <ArrowUpRight size={13} />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p
                    className={cn(
                      "text-xs leading-relaxed",
                      isLight ? "text-slate-500" : "text-ink-subtle"
                    )}
                  >
                    Social profiles are configured via environment variables before launch.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Signature Band */}
        <div
          className={cn(
            "mt-14 flex flex-col gap-5 border-t pt-8 sm:mt-20 sm:gap-6 md:flex-row md:items-center md:justify-between",
            isSage
              ? "border-[#CFD9C5]"
              : isLight
                ? "border-slate-200"
                : "border-white/[0.08]"
          )}
        >
          <div
            className={cn(
              "flex flex-wrap items-center gap-x-6 gap-y-2 text-xs",
              isLight ? "text-slate-500" : "text-ink-subtle"
            )}
          >
            <span>
              © {siteConfig.copyrightYear} {siteConfig.name}. All rights reserved.
            </span>
            <Link
              href="/privacy-policy"
              className={cn(
                "transition-colors",
                isLight ? "hover:text-slate-950" : "hover:text-ink"
              )}
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-and-conditions"
              className={cn(
                "transition-colors",
                isLight ? "hover:text-slate-950" : "hover:text-ink"
              )}
            >
              Terms &amp; Conditions
            </Link>
          </div>

          <p
            className={cn(
              "font-mono text-xs uppercase tracking-[0.2em]",
              isLight ? "text-slate-500" : "text-ink-muted"
            )}
          >
            {siteConfig.tagline}
          </p>
        </div>

        {/* Subtle Oversized Footer Wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-8 select-none overflow-hidden sm:mt-10"
        >
          <p
            className={cn(
              "text-center font-display text-[clamp(3.2rem,18vw,14rem)] font-bold leading-[0.82] tracking-[-0.04em]",
              isLight ? "text-slate-950/[0.035]" : "text-white/[0.03]"
            )}
          >
            {siteConfig.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
