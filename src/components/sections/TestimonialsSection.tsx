import { Quote } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionEyebrow } from "@/components/seo/JsonLd";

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
 * ratings. Clearly marks reserved layout slots until real client quotes are supplied.
 */
export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="relative overflow-hidden border-b border-white/[0.07] bg-[#060706] py-24 sm:py-28"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <SectionEyebrow index="07" label="Client Perspectives" />
            <h2 className="mt-6 font-display text-[clamp(2.1rem,4.5vw,3.8rem)] font-semibold leading-[1.03] tracking-[-0.032em] text-ink">
              Good Work Speaks.{" "}
              <span className="text-ink-muted">People Make It Matter.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="max-w-md text-sm leading-relaxed text-ink-muted lg:ml-auto">
              We refuse to publish invented reviews or fictional ratings. These
              reserved slots will display genuine, permission-approved client
              perspectives as projects go live.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {PLACEHOLDER_SLOTS.map((slot, idx) => (
            <Reveal key={slot.index} delay={idx * 0.08}>
              <div className="flex h-full flex-col justify-between rounded-[22px] border border-dashed border-white/[0.12] bg-[#0a0c0b]/70 p-7 sm:p-8">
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
