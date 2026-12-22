import { Reveal } from "@/components/motion/Reveal";
import { SectionEyebrow } from "@/components/seo/JsonLd";
import { techEcosystem } from "@/data/tech";

export function TechEcosystemSection() {
  const rowA = techEcosystem.slice(0, 7);
  const rowB = techEcosystem.slice(7);

  return (
    <section
      id="technology"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#050505] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <SectionEyebrow index="06" label="Technology & Innovation" />
            <h2 className="mt-5 font-display text-[clamp(1.9rem,6vw,3.8rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-ink sm:mt-6 sm:leading-[1.03]">
              Built With the{" "}
              <span className="text-ink-muted">Right Technology.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="max-w-md text-sm leading-relaxed text-ink-muted lg:ml-auto">
              Modern, dependable tools chosen to fit each project—never forced
              into it. Platforms listed reflect our service stack and do not
              imply official partnerships or endorsements.
            </p>
          </Reveal>
        </div>
      </div>

      {/* Subtle architectural infinite ticker */}
      <div className="relative mt-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] sm:mt-14">
        <div className="animate-marquee flex w-max gap-3 sm:gap-4">
          {[...rowA, ...rowA].map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="flex items-center gap-3 rounded-full border border-white/[0.08] bg-[#0b0d0c] px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              <span className="font-display text-sm font-medium text-ink sm:text-base">
                {item.name}
              </span>
              <span className="hidden text-xs text-ink-subtle sm:inline">
                {item.role}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Static accessible grid for full clarity */}
      <div className="mx-auto mt-10 w-full px-5 sm:px-8 lg:px-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {rowB.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-white/[0.07] bg-[#090b0a] px-5 py-4 transition-colors hover:border-white/[0.16]"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
                {item.category}
              </p>
              <p className="mt-1.5 font-display text-lg font-medium text-ink">
                {item.name}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">{item.role}</p>
            </div>
          ))}
          <div className="flex flex-col justify-center rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.015] px-5 py-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-lime">
              Stack-Agnostic
            </p>
            <p className="mt-1.5 text-sm text-ink-muted">
              We adapt around the tools your business already relies on.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
