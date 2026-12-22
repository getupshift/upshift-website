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
    <section className="relative overflow-hidden border-b border-white/[0.08] pb-12 pt-28 sm:pb-20 sm:pt-40 lg:pb-24 lg:pt-44">
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_25%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-120px] h-[340px] w-[720px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(209,240,51,0.09)_0%,transparent_66%)] sm:h-[480px] sm:w-[960px]"
      />

      <div className="relative z-10 mx-auto w-full px-5 sm:px-8 lg:px-12">
        <Reveal>
          <SectionEyebrow index={index} label={eyebrow} />
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2rem,7.2vw,5.2rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-ink sm:mt-7 sm:leading-[1.01]">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-muted sm:mt-6 sm:text-lg">
            {description}
          </p>
          {meta ? <div className="mt-6 sm:mt-8">{meta}</div> : null}
        </Reveal>
      </div>
    </section>
  );
}
