import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { Reveal } from "@/components/motion/Reveal";
import { siteConfig } from "@/config/site";

export function FinalCtaSection() {
  return (
    <section
      id="cta"
      className="relative overflow-hidden bg-[#050505] py-20 sm:py-28 lg:py-36"
    >
      {/* Zero-blur pure CSS ambient aura & Official BrandMark watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.14)_0%,transparent_66%)] sm:h-[680px] sm:w-[680px]"
      />
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(circle_at_50%_50%,#000_18%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.05]"
      >
        <BrandMark height={190} monochrome className="animate-pulse-slow h-auto w-[280px] text-ink sm:w-[440px] lg:w-[513px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1040px] px-5 text-center sm:px-8">
        <Reveal>
          <div className="mx-auto mb-6 flex h-14 w-24 items-center justify-center rounded-2xl border border-lime/35 bg-[#0a0d0a] shadow-[0_0_36px_rgba(209,240,51,0.16)] sm:mb-8 sm:h-16 sm:w-28">
            <BrandMark height={24} className="sm:h-[26px]" />
          </div>

          <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-lime sm:text-[11px] sm:tracking-[0.22em]">
            Your next move starts here
          </p>

          <h2 className="mt-5 font-display text-[clamp(2rem,8.5vw,5rem)] font-semibold leading-[1.01] tracking-[-0.036em] text-ink sm:mt-6 sm:leading-[0.98]">
            Ready to Move Your{" "}
            <span className="lime-glow-text">Business Forward?</span>
          </h2>

          <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-ink-muted sm:mt-6 sm:text-lg">
            Let&apos;s turn your next big idea into something real.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:mt-10 sm:flex-row">
            <Link
              href="/contact?intent=start-project"
              className="btn-lime inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-lime px-7 py-4 text-[15px] font-semibold text-[#050505] sm:w-auto sm:px-8"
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
