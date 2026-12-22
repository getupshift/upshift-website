import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Info } from "lucide-react";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { Reveal } from "@/components/motion/Reveal";
import { workProjects } from "@/data/work";
import { getPublicWorkProjects } from "@/lib/public-db";
import { buildMetadata } from "@/lib/metadata";

export async function generateStaticParams() {
  return workProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allProjects = await getPublicWorkProjects();
  const project = allProjects.find((p) => p.slug === slug);
  if (!project) return {};
  return buildMetadata({
    title: project.badge === "Concept Study" ? `${project.title} (Concept Study)` : project.title,
    description: project.summary,
    path: `/work/${project.slug}`,
  });
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allProjects = await getPublicWorkProjects();
  const project = allProjects.find((p) => p.slug === slug);
  if (!project) notFound();

  const nextIndex =
    (allProjects.findIndex((p) => p.slug === project.slug) + 1) %
    allProjects.length;
  const nextProject = allProjects[nextIndex];

  return (
    <>
      <article className="bg-[#050505] pb-14 pt-28 sm:pb-20 sm:pt-40">
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-lime"
          >
            <ArrowLeft size={14} />
            Back to all concept studies
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime/35 bg-lime/[0.08] px-3.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-lime">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              {project.badge}
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-ink-subtle">
              {project.category} · {project.industry}
            </span>
          </div>

          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2rem,7vw,4.8rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-ink sm:mt-6 sm:leading-[1.01]">
            {project.title}
          </h1>

          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-muted sm:mt-5 sm:text-lg">
            {project.summary}
          </p>

          {/* Hero Mockup Image */}
          <Reveal className="mt-8 sm:mt-12">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[20px] border border-white/[0.1] bg-[#0c0e0d] sm:rounded-[28px]">
              <Image
                src={project.image}
                alt={project.imageAlt}
                fill
                priority
                sizes="(max-width: 1380px) 100vw, 1380px"
                className="object-cover"
              />
            </div>
          </Reveal>

          {/* Honest Disclaimer */}
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-white/[0.1] bg-white/[0.025] p-4 text-sm text-ink-muted">
            <Info size={16} className="mt-0.5 shrink-0 text-lime" />
            <p>{project.disclaimer}</p>
          </div>

          {/* Detail Grid */}
          <div className="mt-16 grid gap-12 lg:grid-cols-12">
            <div className="space-y-10 lg:col-span-7">
              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-lime">
                  The Challenge
                </h2>
                <p className="mt-3 text-[16px] leading-[1.78] text-ink-muted">
                  {project.challenge}
                </p>
              </div>
              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-lime">
                  Design &amp; Systems Direction
                </h2>
                <p className="mt-3 text-[16px] leading-[1.78] text-ink-muted">
                  {project.direction}
                </p>
              </div>
              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-lime">
                  Architecture Highlights
                </h2>
                <ul className="mt-4 space-y-3">
                  {project.architectureHighlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-[15px] text-ink/90"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <aside className="space-y-6 lg:col-span-5">
              <div className="rounded-[20px] border border-white/[0.09] bg-[#0b0d0c] p-5 sm:rounded-[24px] sm:p-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
                  Services Demonstrated
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.services.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 text-xs text-ink"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
                  Concept Deliverables
                </p>
                <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                  {project.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-2.5">
                      <span className="h-1 w-1 rounded-full bg-lime" />
                      {d}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/contact?intent=start-project"
                  className="btn-lime mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-lime px-6 py-3.5 text-sm font-semibold text-[#050505]"
                >
                  <span>Build Something Similar</span>
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </aside>
          </div>

          {/* Next Project */}
          <div className="mt-20 border-t border-white/[0.08] pt-10">
            <Link
              href={`/work/${nextProject.slug}`}
              className="group flex items-center justify-between gap-4 rounded-[22px] border border-white/[0.08] bg-[#0b0d0c] p-7 transition-colors hover:border-lime/40"
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
                  Next Concept Study
                </p>
                <p className="mt-1.5 font-display text-2xl font-semibold text-ink transition-colors group-hover:text-lime">
                  {nextProject.title}
                </p>
              </div>
              <ArrowUpRight
                size={24}
                className="text-ink-subtle transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-lime"
              />
            </Link>
          </div>
        </div>
      </article>

      <FinalCtaSection />
    </>
  );
}
