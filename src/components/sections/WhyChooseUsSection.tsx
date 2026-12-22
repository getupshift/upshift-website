import { Reveal } from "@/components/motion/Reveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { SectionEyebrow } from "@/components/seo/JsonLd";
import { differentiatorsData } from "@/data/differentiators";
import { cn } from "@/lib/cn";

export function WhyChooseUsSection() {
  return (
    <section
      id="why-upshift"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#070807] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 sm:gap-10 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <SectionEyebrow index="03" label="Why Choose Us" />
            <h2 className="mt-5 font-display text-[clamp(1.9rem,6vw,3.9rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-ink sm:mt-6 sm:leading-[1.03]">
              Technology Should Make{" "}
              <span className="text-ink-muted">Business Easier.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="max-w-md text-[14.5px] leading-relaxed text-ink-muted sm:text-[15px] lg:ml-auto">
              Goodbye, outdated systems and vague agency promises. We focus on
              thoughtful execution, honest expectations, and work that holds up
              in the real world.
            </p>
          </Reveal>
        </div>

        {/* Asymmetric 12-col editorial bento grid for 7 differentiators */}
        <div className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2 lg:grid-cols-12">
          {differentiatorsData.map((item, idx) => {
            const spanClass =
              idx === 0
                ? "lg:col-span-6"
                : idx === 1
                ? "lg:col-span-6"
                : idx === 2 || idx === 3 || idx === 4
                ? "lg:col-span-4"
                : "lg:col-span-6";

            return (
              <Reveal key={item.index} delay={idx * 0.05} className={cn(spanClass)}>
                <SpotlightCard className="group flex h-full flex-col justify-between p-5 sm:p-7 lg:p-8">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-lime">
                      {item.index}
                    </span>
                    <span className="rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
                      {item.tag}
                    </span>
                  </div>

                  <div className="mt-6 sm:mt-8">
                    <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-ink sm:text-[1.45rem]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                      {item.description}
                    </p>
                  </div>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
