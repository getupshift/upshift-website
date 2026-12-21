import { SectionEyebrow } from "@/components/seo/JsonLd";
import { Reveal } from "@/components/motion/Reveal";

interface PageHeaderProps {
  eyebrow: string;
  index?: string;
  title: string;
  description: string;
  meta?: React.ReactNode;
}

export function PageHeader({
  eyebrow,
  index,
  title,
  description,
  meta,
}: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.08] pb-16 pt-36 sm:pb-24 sm:pt-44">
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_25%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-120px] h-[480px] w-[960px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(209,240,51,0.09)_0%,transparent_66%)]"
      />

      <div className="relative z-10 mx-auto w-full px-5 sm:px-8 lg:px-12">
        <Reveal>
          <SectionEyebrow index={index} label={eyebrow} />
          <h1 className="mt-7 max-w-4xl font-display text-[clamp(2.5rem,6vw,5.2rem)] font-semibold leading-[1.01] tracking-[-0.035em] text-ink">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
            {description}
          </p>
          {meta ? <div className="mt-8">{meta}</div> : null}
        </Reveal>
      </div>
    </section>
  );
}
