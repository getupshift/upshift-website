import { Suspense } from "react";
import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactFormWithParams } from "@/components/forms/ContactFormWithParams";
import { ContactForm } from "@/components/forms/ContactForm";
import { FaqSection } from "@/components/sections/FaqSection";
import { getDisplayContactEmail, siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Contact — Start a Project",
  description:
    "Start a conversation with UPSHIFT about web development, SEO, GEO & AEO, branding, AI automation, CRM, or custom business systems.",
  path: "/contact",
});

export default function ContactPage() {
  const displayEmail = getDisplayContactEmail();

  return (
    <>
      <PageHeader
        eyebrow="Let's Talk"
        title="Ready to Start Something Great?"
        description="Share a quick summary of your business, goals, or the bottleneck you want to solve. Clear answers, zero pressure, and honest recommendations."
      />

      <section className="border-b border-white/[0.08] bg-[#050505] py-14 sm:py-24 lg:py-28">
        <div className="mx-auto grid w-full gap-8 px-5 sm:gap-12 sm:px-8 lg:grid-cols-12 lg:px-12">
          {/* Left Form Column */}
          <div className="lg:col-span-7">
            <Suspense fallback={<ContactForm />}>
              <ContactFormWithParams />
            </Suspense>
          </div>

          {/* Right Configurable Contact Info */}
          <aside className="space-y-5 lg:col-span-5 lg:space-y-6">
            <div className="rounded-[20px] border border-white/[0.09] bg-[#0b0d0c] p-5 sm:rounded-[24px] sm:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
                Direct Details
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                All contact details below are centralized in{" "}
                <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-xs text-ink">
                  src/config/site.ts
                </code>{" "}
                and environment variables so you can update them once before launch.
              </p>

              <div className="mt-7 space-y-5">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.03] text-lime">
                    <Mail size={17} />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-ink-subtle">
                      Email
                    </p>
                    {siteConfig.contact.email ? (
                      <a
                        href={`mailto:${displayEmail}`}
                        className="mt-0.5 inline-block text-sm text-ink transition-colors hover:text-lime"
                      >
                        {displayEmail}
                      </a>
                    ) : (
                      <p className="mt-0.5 font-mono text-xs text-ink-muted">
                        {displayEmail}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.03] text-lime">
                    <Phone size={17} />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-ink-subtle">
                      Phone
                    </p>
                    {siteConfig.contact.phone ? (
                      <a
                        href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                        className="mt-0.5 inline-block text-sm text-ink transition-colors hover:text-lime"
                      >
                        {siteConfig.contact.phone}
                      </a>
                    ) : (
                      <p className="mt-0.5 font-mono text-xs text-ink-muted">
                        {siteConfig.contact.phonePlaceholder}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.03] text-lime">
                    <MapPin size={17} />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-ink-subtle">
                      Studio Location
                    </p>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {siteConfig.contact.location ??
                        siteConfig.contact.locationPlaceholder}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[20px] border border-white/[0.09] bg-[#0b0d0c] p-5 sm:rounded-[24px] sm:p-8">
              <div className="flex items-center gap-3 text-lime">
                <MessageSquare size={18} />
                <p className="font-mono text-[11px] uppercase tracking-[0.18em]">
                  What happens next?
                </p>
              </div>
              <ol className="mt-5 space-y-4 text-sm leading-relaxed text-ink-muted">
                <li className="flex gap-3">
                  <span className="font-mono text-xs text-lime">01</span>
                  We review what you are trying to build, fix, or automate.
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs text-lime">02</span>
                  We reply with straightforward clarifying questions or suggest a
                  brief discovery call.
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs text-lime">03</span>
                  You receive a clear scope direction and honest timeline—no
                  pressure or jargon walls.
                </li>
              </ol>
              <p className="mt-6 border-t border-white/[0.07] pt-4 text-xs text-ink-subtle">
                {siteConfig.contact.responseTimeNote}
              </p>
            </div>
          </aside>
        </div>
      </section>

      <FaqSection />
    </>
  );
}
