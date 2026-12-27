import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Headphones,
  MessageSquareText,
  PhoneCall,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AiInteractiveDemo } from "@/components/ai/AiInteractiveDemo";
import { AiProductsBand } from "@/components/ai/AiProductsBand";
import { DivisionFaqAccordion } from "@/components/layout/DivisionFaqAccordion";
import { DivisionInquiryForm } from "@/components/forms/DivisionInquiryForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { aiFaqs, aiHowItWorks, aiServices } from "@/data/ai";
import { getPublicProducts } from "@/lib/public-products";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export const metadata = buildMetadata({
  title: "UPSHIFT AI — Intelligence That Works For Your Business",
  description:
    "AI-powered customer communication and business assistants by UPSHIFT AI: Voice Receptionist, WhatsApp AI Agents, AI Customer Support, and Appointment Assistants.",
  path: "/ai",
  keywords: [
    "UPSHIFT AI",
    "AI voice receptionist",
    "WhatsApp AI agents",
    "AI customer support",
    "AI appointment assistant",
    "UPSHIFT Chat",
    "UPSHIFT Reception",
  ],
});

const SERVICE_ICONS = {
  "voice-receptionist": PhoneCall,
  "whatsapp-agents": MessageSquareText,
  "customer-support": Headphones,
  "appointment-assistants": CalendarCheck,
} as const;

export default async function AiHomePage() {
  const products = await getPublicProducts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "UPSHIFT AI",
    description:
      "AI-powered assistants for voice reception, WhatsApp enquiries, customer support, and appointment booking.",
    provider: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.siteUrl,
    },
    url: `${siteConfig.siteUrl}/ai`,
  };

  return (
    <div className="bg-[#F4F6F9] text-slate-950 selection:bg-[#D1F033] selection:text-[#050505]">
      <JsonLd data={jsonLd} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pb-28 lg:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[6%] top-12 h-[340px] w-[500px] rounded-full bg-[#D1F033]/22 blur-[120px]"
        />
        <div className="relative z-10 mx-auto grid w-full grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
          <div className="min-w-0 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D8E79A] bg-[#F5FBE0] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#354400]">
              <Sparkles size={12} />
              UPSHIFT AI · INTELLIGENT EXPERIENCES
            </span>

            <h1 className="mt-6 font-display text-[clamp(2.35rem,5.5vw,4.7rem)] font-semibold leading-[1.02] tracking-[-0.038em] text-slate-950">
              Meet the AI That Moves Your Business Forward.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Give your business intelligent assistants that help manage conversations,
              respond to enquiries and support customers.
            </p>

            <p className="mt-4 font-mono text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
              Intelligence That Works For Your Business.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#inquire"
                className="btn-lime inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#D1F033] px-7 py-3.5 text-sm font-semibold text-[#050505]"
              >
                <span>Request an AI Demo</span>
                <ArrowUpRight size={16} />
              </a>
              <a
                href="#solutions"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#0D0F12] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <span>Explore AI Solutions</span>
              </a>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <AiInteractiveDemo initialMode="chat" />
          </div>
        </div>
      </section>

      {/* AI Services */}
      <section
        id="solutions"
        className="scroll-mt-24 border-b border-slate-200 bg-[#F4F6F9] py-16 sm:py-24 lg:py-28"
      >
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#465A00]">
                AI Solutions
              </p>
              <h2 className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4.6vw,3.45rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-slate-950">
                Practical assistants designed for everyday customer interactions.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">
              No hype or vague promises—just clear communication experiences with
              guardrails and human handoff.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {aiServices.map((service) => {
              const Icon = SERVICE_ICONS[service.slug];
              return (
                <Link
                  key={service.slug}
                  href={service.href}
                  className="group flex h-full flex-col justify-between rounded-[26px] border border-slate-200 bg-white p-7 shadow-[0_14px_38px_-30px_rgba(15,23,42,0.12)] transition-all duration-200 hover:border-[#0D0F12] sm:p-8"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D8E79A] bg-[#F5FBE0] text-[#354400]">
                        <Icon size={20} />
                      </span>
                      <ArrowUpRight
                        size={16}
                        className="text-slate-400 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-950"
                      />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.025em] text-slate-950">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                      {service.summary}
                    </p>
                  </div>

                  <div className="mt-7 inline-flex items-center gap-1.5 border-t border-slate-100 pt-4 text-xs font-semibold text-[#354400]">
                    <span>Explore preview &amp; setup</span>
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Product Showcase (reads live Supabase product status) */}
      <AiProductsBand products={products} />

      {/* How It Works & Guardrails */}
      <section
        id="how-it-works"
        className="scroll-mt-24 border-b border-slate-200 bg-[#F4F6F9] py-16 sm:py-24"
      >
        <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <div className="rounded-[26px] border border-slate-800 bg-[#0D0F12] p-7 text-white sm:p-9">
                <span className="inline-flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#D1F033]">
                  <ShieldCheck size={14} />
                  Responsible AI
                </span>
                <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em]">
                  Human judgment stays in charge.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Every assistant we configure respects strict boundaries—using
                  approved company information, refusing to guess pricing or policies,
                  and handing complex conversations to your team cleanly.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {aiHowItWorks.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0D0F12] font-mono text-[10.5px] font-semibold text-[#D1F033]">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <DivisionFaqAccordion
        items={aiFaqs}
        theme="light"
        heading="UPSHIFT AI"
        headingMuted="FAQs."
        description="Honest answers about demos, product statuses, and third-party API fees."
        id="ai-faqs"
      />

      {/* Demo Request Inquiry */}
      <section id="inquire" className="scroll-mt-24 bg-[#F4F6F9] py-16 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-12">
          <DivisionInquiryForm division="ai" theme="light" sourcePage="/ai" />
        </div>
      </section>
    </div>
  );
}
