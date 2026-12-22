import { HeroSection } from "@/components/sections/HeroSection";
import { CinematicScrollSection } from "@/components/sections/CinematicScrollSection";
import { ValuePropSection } from "@/components/sections/ValuePropSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { TechEcosystemSection } from "@/components/sections/TechEcosystemSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getPublicFaqs,
  getPublicServices,
  getPublicTestimonials,
  getPublicWorkProjects,
} from "@/lib/public-db";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "UPSHIFT — Move Business Forward",
  description:
    "Next-generation digital growth and technology agency delivering high-performance web development, SEO, GEO & AEO, branding, AI automation, CRM, and custom ERP systems.",
  path: "/",
  keywords: [
    "digital growth agency",
    "web development agency",
    "SEO GEO AEO",
    "AI automation",
    "custom CRM development",
    "ERP custom software",
    "brand identity design",
  ],
});

export default async function HomePage() {
  const [projects, testimonials, services, faqItems] = await Promise.all([
    getPublicWorkProjects(),
    getPublicTestimonials(),
    getPublicServices(),
    getPublicFaqs(),
  ]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />
      <HeroSection />
      <CinematicScrollSection />
      <ValuePropSection />
      <ServicesSection services={services} />
      <WhyChooseUsSection />
      <ProcessSection />
      <SelectedWorkSection projects={projects} />
      <TechEcosystemSection />
      <TestimonialsSection testimonials={testimonials} />
      <FaqSection items={faqItems} />
      <FinalCtaSection />
    </>
  );
}
