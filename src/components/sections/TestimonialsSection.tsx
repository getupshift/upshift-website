import { Quote, Star } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionEyebrow } from "@/components/seo/JsonLd";
import type { PublicTestimonial } from "@/lib/public-db";

const PLACEHOLDER_SLOTS = [
  {
    index: "01",
    label: "Client Story Slot — Pending Verification",
    note: "Reserved for a verified founder or business-owner review covering web development or branding.",
  },
  {
    index: "02",
    label: "Client Story Slot — Pending Verification",
    note: "Reserved for a verified partner perspective on search visibility (SEO, GEO & AEO) or ongoing growth.",
  },
  {
    index: "03",
    label: "Client Story Slot — Pending Verification",
    note: "Reserved for a verified operations review covering AI automation, CRM, or custom business systems.",
  },
] as const;

/**
 * Intentionally avoids fabricated testimonials, fake people, or unverified star
 * ratings. Displays real published testimonials from Supabase when available,
 * and clearly marks reserved layout slots otherwise.
 */
export function TestimonialsSection({
  testimonials,
}: {
  testimonials?: PublicTestimonial[];
}) {
  const hasPublished = Boolean(testimonials && testimonials.length > 0);

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#060706] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <SectionEyebrow index="07" label="Client Perspectives" />
            <h2 className="mt-5 font-display text-[clamp(1.9rem,6vw,3.8rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-ink sm:mt-6 sm:leading-[1.03]">
              Good Work Speaks.{" "}
              <span className="text-ink-muted">People Make It Matter.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="max-w-md text-sm leading-relaxed text-ink-muted lg:ml-auto">
              {hasPublished
                ? "Verified, permission-approved perspectives from businesses we have partnered with."
                : "We refuse to publish invented reviews or fictional ratings. These reserved slots will display genuine, permission-approved client perspectives as projects go live."}
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 sm:mt-14 sm:gap-5 md:grid-cols-3">
          {hasPublished
            ? testimonials!.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.08}>
                  <article className="flex h-full flex-col justify-between rounded-[20px] border border-white/[0.1] bg-[#0a0c0b] p-5 sm:rounded-[22px] sm:p-7 lg:p-8">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-lime/25 bg-lime/[0.08] text-lime">
                          <Quote size={16} />
                        </span>
                        {item.rating ? (
                          <div className="flex items-center gap-0.5 text-lime" aria-label={`${item.rating} out of 5 stars`}>
                            {Array.from({ length: item.rating }).map((_, i) => (
                              <Star key={i} size={13} fill="currentColor" />
                            ))}
                          </div>
                        ) : null}
                      </div>
                      <p className="mt-6 text-[15px] leading-relaxed text-ink/90">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>

                    <div className="mt-8 border-t border-white/[0.08] pt-4">
                      <p className="font-display text-sm font-semibold text-ink">
                        {item.clientName}
                      </p>
                      {(item.designation || item.company) ? (
                        <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-subtle">
                          {[item.designation, item.company].filter(Boolean).join(" · ")}
                        </p>
                      ) : null}
                    </div>
                  </article>
                </Reveal>
              ))
            : PLACEHOLDER_SLOTS.map((slot, idx) => (
                <Reveal key={slot.index} delay={idx * 0.08}>
                  <div className="flex h-full flex-col justify-between rounded-[20px] border border-dashed border-white/[0.12] bg-[#0a0c0b]/70 p-5 sm:rounded-[22px] sm:p-7 lg:p-8">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.02] text-lime/70">
                          <Quote size={16} />
                        </span>
                        <span className="rounded-full border border-lime/25 bg-lime/[0.06] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-lime">
                          Placeholder {slot.index}
                        </span>
                      </div>
                      <p className="mt-7 font-display text-lg font-medium text-ink/75">
                        {slot.label}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-ink-subtle">
                        {slot.note}
                      </p>
                    </div>

                    <div className="mt-8 border-t border-white/[0.06] pt-4">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-subtle">
                        [Verified Name · Role · Company]
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
        </div>
      </div>
    </section>
  );
}
