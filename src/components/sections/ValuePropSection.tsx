import { Compass, Layers, Cpu } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { SectionEyebrow } from "@/components/seo/JsonLd";

const PILLARS = [
  {
    index: "01",
    title: "Strategy",
    description:
      "Understand the business, identify opportunities and create a clear growth direction.",
    detail:
      "We map goals, audience friction, and technical constraints before recommending a single deliverable.",
    icon: Compass,
  },
  {
    index: "02",
    title: "Creativity",
    description:
      "Build memorable brands, beautiful digital experiences and engaging communication.",
    detail:
      "Sharp visual systems and plain-English messaging designed to earn attention and lasting credibility.",
    icon: Layers,
  },
  {
    index: "03",
    title: "Technology",
    description:
      "Develop intelligent systems, automation and digital infrastructure that help businesses operate better.",
    detail:
      "Clean, scalable code connecting websites, search visibility, workflows, CRMs, and internal operations.",
    icon: Cpu,
  },
] as const;

export function ValuePropSection() {
  return (
    <section
      id="approach"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#060706] py-24 sm:py-32"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <SectionEyebrow index="01" label="Philosophy" />
            <h2 className="mt-6 font-display text-[clamp(2.1rem,4.6vw,3.9rem)] font-semibold leading-[1.03] tracking-[-0.032em] text-ink">
              More Than Digital Services.{" "}
              <span className="text-ink-muted">A Better Way to Grow.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="max-w-md text-[15.5px] leading-relaxed text-ink-muted lg:ml-auto">
              Most businesses are stuck juggling separate designers, developers,
              SEO vendors, and software tools that never talk to each other.
              UPSHIFT brings strategy, creativity, and technology together to
              solve real business problems as one cohesive system.
            </p>
          </Reveal>
        </div>

        {/* 3 Pillars Grid */}
        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <Reveal key={pillar.index} delay={idx * 0.08}>
                <SpotlightCard className="group h-full p-8 sm:p-9">
                  <div className="flex items-start justify-between">
                    <span className="font-display text-5xl font-semibold tracking-[-0.04em] text-white/[0.12] transition-colors duration-300 group-hover:text-lime/70">
                      {pillar.index}
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.09] bg-white/[0.03] text-lime transition-all duration-300 group-hover:border-lime/40 group-hover:bg-lime/[0.08]">
                      <Icon size={20} strokeWidth={1.65} />
                    </span>
                  </div>

                  <h3 className="mt-10 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
                    {pillar.index} — {pillar.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink/90">
                    {pillar.description}
                  </p>
                  <p className="mt-4 border-t border-white/[0.07] pt-4 text-sm leading-relaxed text-ink-muted">
                    {pillar.detail}
                  </p>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
