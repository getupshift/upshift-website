import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { Reveal } from "@/components/motion/Reveal";
import { siteConfig } from "@/config/site";

export function FinalCtaSection() {
  return (
    <section
      id="cta"
      className="relative overflow-hidden bg-[#050505] py-28 sm:py-36"
    >
      {/* Zero-blur pure CSS ambient aura & Official BrandMark watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.14)_0%,transparent_66%)]"
      />
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(circle_at_50%_50%,#000_18%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.05]"
      >
        <BrandMark height={190} monochrome className="animate-pulse-slow text-ink" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1040px] px-5 text-center sm:px-8">
        <Reveal>
          <div className="mx-auto mb-8 flex h-16 w-28 items-center justify-center rounded-2xl border border-lime/35 bg-[#0a0d0a] shadow-[0_0_36px_rgba(209,240,51,0.16)]">
            <BrandMark height={26} />
          </div>

          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-lime">
            Your next move starts here
          </p>

          <h2 className="mt-6 font-display text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.036em] text-ink">
            Ready to Move Your{" "}
            <span className="lime-glow-text">Business Forward?</span>
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-ink-muted sm:text-lg">
            Let&apos;s turn your next big idea into something real.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/contact?intent=start-project"
              className="btn-lime inline-flex items-center gap-2 rounded-full bg-lime px-8 py-4 text-[15px] font-semibold text-[#050505]"
            >
              <span>Let&apos;s Talk About Your Project</span>
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <p className="mt-6 text-sm text-ink-subtle">
            Have a question? We&apos;re just a message away. ·{" "}
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-ink-muted">
              {siteConfig.tagline}
            </span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
