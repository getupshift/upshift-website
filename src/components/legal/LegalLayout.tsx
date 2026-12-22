"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, ChevronDown, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { type LegalSection } from "@/data/legal";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

interface LegalLayoutProps {
  eyebrow: string;
  title: string;
  description: string;
  sections: LegalSection[];
  alternateLink: { label: string; href: string };
}

export function LegalLayout({
  eyebrow,
  title,
  description,
  sections,
  alternateLink,
}: LegalLayoutProps) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    const headings = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean) as HTMLElement[];

    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
    );

    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [sections]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setTocOpen(false);
    if (window.__lenis) {
      window.__lenis.scrollTo(el, { offset: -108 });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollTop = () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#050505]">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        meta={
          <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
            <span className="rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 font-mono uppercase tracking-[0.14em]">
              Last Updated: {siteConfig.legal.lastUpdated}
            </span>
            <Link
              href={alternateLink.href}
              className="rounded-full border border-white/[0.1] px-3.5 py-1.5 text-ink-muted transition-colors hover:border-lime/40 hover:text-lime"
            >
              Read {alternateLink.label} →
            </Link>
          </div>
        }
      />

      <div className="mx-auto w-full px-5 py-12 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        {/* Draft / Legal Review Banner */}
        <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-400/25 bg-amber-400/[0.05] p-4 text-sm leading-relaxed text-amber-100/90 sm:mb-14 sm:gap-3.5 sm:p-5">
          <ShieldAlert size={18} className="mt-0.5 shrink-0 text-amber-300" />
          <p>
            <strong className="font-semibold text-amber-100">
              Configurable draft notice:
            </strong>{" "}
            Bracketed entries such as{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">
              [Legal Business Name]
            </code>{" "}
            and{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">
              [Registered Office Address]
            </code>{" "}
            are placeholders awaiting confirmed company details and review by a
            qualified legal professional prior to public publication.
          </p>
        </div>

        {/* Mobile Collapsible Table of Contents */}
        <div className="mb-10 rounded-2xl border border-white/[0.1] bg-[#0b0d0c] lg:hidden">
          <button
            type="button"
            onClick={() => setTocOpen((prev) => !prev)}
            aria-expanded={tocOpen}
            className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-ink"
          >
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
              Table of Contents ({sections.length})
            </span>
            <ChevronDown
              size={17}
              className={cn(
                "text-ink-muted transition-transform duration-200",
                tocOpen && "rotate-180"
              )}
            />
          </button>
          {tocOpen ? (
            <nav
              aria-label="Legal table of contents"
              className="border-t border-white/[0.08] px-5 py-4"
            >
              <ul className="space-y-1">
                {sections.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(s.id)}
                      className={cn(
                        "flex min-h-[42px] w-full items-center gap-3 py-1.5 text-left text-sm transition-colors",
                        activeId === s.id
                          ? "text-lime"
                          : "text-ink-muted hover:text-ink"
                      )}
                    >
                      <span className="font-mono text-[11px] text-ink-subtle">
                        {s.number}
                      </span>
                      <span>{s.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>

        <div className="grid gap-14 lg:grid-cols-12">
          {/* Sticky Desktop Table of Contents */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto pr-4">
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
                On this page
              </p>
              <nav aria-label="Legal table of contents">
                <ul className="space-y-1.5 border-l border-white/[0.08] pl-4">
                  {sections.map((s) => {
                    const active = activeId === s.id;
                    return (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => scrollToSection(s.id)}
                          className={cn(
                            "relative flex w-full items-baseline gap-2.5 py-1.5 text-left text-[13.5px] leading-snug transition-colors",
                            active
                              ? "font-medium text-lime"
                              : "text-ink-muted hover:text-ink"
                          )}
                        >
                          {active ? (
                            <span
                              aria-hidden="true"
                              className="absolute -left-[17px] top-2 bottom-2 w-[2px] rounded-full bg-lime"
                            />
                          ) : null}
                          <span className="shrink-0 font-mono text-[10.5px] text-ink-subtle">
                            {s.number}
                          </span>
                          <span>{s.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </aside>

          {/* Narrow Readable Document Body */}
          <article className="max-w-[68ch] space-y-14 lg:col-span-8">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-28 border-b border-white/[0.07] pb-12 last:border-b-0"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-lime">
                  Section {section.number}
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.022em] text-ink sm:text-[1.75rem]">
                  {section.title}
                </h2>

                <div className="mt-5 space-y-4 text-[15.5px] leading-[1.78] text-ink-muted">
                  {section.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                {section.bullets ? (
                  <ul className="mt-5 space-y-2.5 text-[15px] leading-relaxed text-ink-muted">
                    {section.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime/80" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {section.callout ? (
                  <div className="mt-6 rounded-2xl border border-lime/20 bg-lime/[0.04] p-4 text-sm leading-relaxed text-ink/85">
                    {section.callout}
                  </div>
                ) : null}
              </section>
            ))}

            {/* Back to Top */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
              <button
                type="button"
                onClick={scrollTop}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-lime/45 hover:text-lime"
              >
                <ArrowUp size={15} />
                Back to top
              </button>
              <Link
                href="/contact"
                className="text-sm text-ink-muted transition-colors hover:text-lime"
              >
                Questions about this document? Contact us →
              </Link>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
