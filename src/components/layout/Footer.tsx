import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { siteConfig, getDisplayContactEmail } from "@/config/site";
import { servicesData } from "@/data/services";

export function Footer() {
  const displayEmail = getDisplayContactEmail();
  const hasRealEmail = Boolean(siteConfig.contact.email);
  const configuredSocials = siteConfig.social.filter((s) => Boolean(s.href));

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#050505]">
      {/* Subtle architectural top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/35 to-transparent"
      />

      <div className="mx-auto w-full px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-14 sm:px-8 sm:pb-12 sm:pt-20 lg:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-14">
          {/* Brand Column */}
          <div className="col-span-2 space-y-5 lg:col-span-4 lg:space-y-6">
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-ink"
              aria-label={`${siteConfig.name} home`}
            >
              <BrandMark height={22} />
              <span className="font-display text-xl font-bold italic tracking-[0.04em]">
                {siteConfig.name}
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
              {siteConfig.shortDescription}
            </p>

            <p className="font-mono text-xs uppercase tracking-[0.18em] text-lime">
              {siteConfig.tagline}
            </p>

            <div className="pt-2">
              <Link
                href="/contact?intent=start-project"
                className="group inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-ink transition-all duration-300 hover:border-lime/50 hover:bg-lime/[0.07]"
              >
                Start a Project
                <ArrowUpRight
                  size={15}
                  className="text-lime transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle sm:mb-5">
              Navigation
            </h3>
            <ul className="space-y-2.5 sm:space-y-3">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-ink-muted transition-colors duration-200 hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/contact"
                  className="text-sm text-ink-muted transition-colors duration-200 hover:text-ink"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Services Links */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle sm:mb-5">
              Key Services
            </h3>
            <ul className="space-y-2.5">
              {servicesData.slice(0, 7).map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="text-sm text-ink-muted transition-colors duration-200 hover:text-ink"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1 text-sm font-medium text-lime transition-colors hover:text-lime-bright"
                >
                  <span>All {servicesData.length} capabilities</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social (Configurable) */}
          <div className="col-span-2 lg:col-span-3">
            <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle sm:mb-5">
              Connect
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                  Email
                </p>
                {hasRealEmail ? (
                  <a
                    href={`mailto:${displayEmail}`}
                    className="mt-1 inline-block text-ink transition-colors hover:text-lime"
                  >
                    {displayEmail}
                  </a>
                ) : (
                  <p className="mt-1 font-mono text-xs text-ink-muted">
                    {displayEmail}
                  </p>
                )}
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                  Phone
                </p>
                {siteConfig.contact.phone ? (
                  <a
                    href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                    className="mt-1 inline-block text-ink transition-colors hover:text-lime"
                  >
                    {siteConfig.contact.phone}
                  </a>
                ) : (
                  <p className="mt-1 font-mono text-xs text-ink-muted">
                    {siteConfig.contact.phonePlaceholder}
                  </p>
                )}
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                  Location
                </p>
                <p className="mt-1 text-ink-muted">
                  {siteConfig.contact.location ?? siteConfig.contact.locationPlaceholder}
                </p>
              </div>

              <div className="pt-2">
                <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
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
                        className="inline-flex items-center gap-1 text-sm text-ink-muted transition-colors hover:text-lime"
                      >
                        {s.label}
                        <ArrowUpRight size={13} />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-ink-subtle">
                    Social links configurable via environment variables before launch.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Signature Band */}
        <div className="mt-14 flex flex-col gap-5 border-t border-white/[0.08] pt-8 sm:mt-20 sm:gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-subtle">
            <span>
              © {siteConfig.copyrightYear} {siteConfig.name} (working name). All
              rights reserved.
            </span>
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-ink"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-and-conditions"
              className="transition-colors hover:text-ink"
            >
              Terms &amp; Conditions
            </Link>
          </div>

          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
            {siteConfig.footerTagline}
          </p>
        </div>

        {/* Subtle Oversized Footer Wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-8 select-none overflow-hidden sm:mt-10"
        >
          <p className="text-center font-display text-[clamp(3.2rem,18vw,14rem)] font-bold leading-[0.82] tracking-[-0.04em] text-white/[0.03]">
            {siteConfig.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
