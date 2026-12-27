import { PageHeader } from "@/components/layout/PageHeader";
import { ValuePropSection } from "@/components/sections/ValuePropSection";
import { DivisionShowcaseSection } from "@/components/home/DivisionShowcaseSection";
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection";
import { TechEcosystemSection } from "@/components/sections/TechEcosystemSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { Reveal } from "@/components/motion/Reveal";
import { BrandMark } from "@/components/brand/BrandMark";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export const metadata = buildMetadata({
  title: "About",
  description:
    "Learn the philosophy behind UPSHIFT—a digital growth and technology agency uniting strategy, creativity, and engineering to move businesses forward.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About UPSHIFT"
        index="04"
        title="Built for Ambitious Businesses Ready for What's Next."
        description="UPSHIFT represents momentum, clarity, and practical progress. We partner with founders, SMBs, and growing enterprises to replace outdated digital friction with refined experiences and dependable systems."
      />

      <section className="border-b border-white/[0.08] bg-[#050505] py-14 sm:py-24 lg:py-28">
        <div className="mx-auto grid w-full items-center gap-10 px-5 sm:gap-12 sm:px-8 lg:grid-cols-12 lg:px-12">
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto flex aspect-square max-w-xs flex-col items-center justify-center rounded-[26px] border border-white/[0.09] bg-[#0a0c0b] sm:max-w-md sm:rounded-[32px] lg:mx-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(209,240,51,0.14)_0%,transparent_70%)] sm:h-64 sm:w-64"
              />
              <BrandMark height={64} className="relative z-10 sm:h-[78px] sm:w-auto" />
              <p className="relative z-10 mt-5 font-display text-3xl font-bold italic tracking-[0.05em] text-ink">
                {siteConfig.name}
              </p>
              <p className="relative z-10 mt-2 text-xs tracking-wide text-ink-muted">
                {siteConfig.tagline}
              </p>
              <span className="absolute bottom-6 left-6 font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink-subtle">
                Official Mark
              </span>
              <span className="absolute bottom-6 right-6 font-mono text-[10.5px] uppercase tracking-[0.2em] text-lime">
                #D1F033
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="space-y-6 lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">
              Why we exist
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.028em] text-ink sm:text-4xl">
              Great design means little if the system behind it slows you down.
            </h2>
            <p className="text-[16px] leading-[1.8] text-ink-muted">
              Too many businesses are forced to stitch together one agency for a
              logo, a freelancer for a website, a separate vendor for search, and
              another developer when spreadsheets finally break. The result feels
              disconnected—and slows down real momentum.
            </p>
            <p className="text-[16px] leading-[1.8] text-ink-muted">
              We treat brand, web presence, search visibility, automation, and
              internal software as connected layers of one system. We speak in
              plain English, keep expectations grounded, and make every business
              detail transparent rather than inventing awards, logos, or
              exaggerated numbers.
            </p>

            <div className="grid gap-4 border-t border-white/[0.08] pt-8 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
                  Working Name Status
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Branding is architected inside one configuration file while
                  final domain availability is finalized.
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
                  Team &amp; Studio Location
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {siteConfig.contact.location ?? siteConfig.contact.locationPlaceholder}
                  {" — "}configurable prior to public launch.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <ValuePropSection />
      <DivisionShowcaseSection />
      <WhyChooseUsSection />
      <TechEcosystemSection />
      <FinalCtaSection />
    </>
  );
}
