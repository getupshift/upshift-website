import { ParentHeroSection } from "@/components/home/ParentHeroSection";
import { CinematicScrollSection } from "@/components/sections/CinematicScrollSection";
import { EcosystemGatewaySection } from "@/components/home/EcosystemGatewaySection";
import { ValuePropSection } from "@/components/sections/ValuePropSection";
import { DivisionShowcaseSection } from "@/components/home/DivisionShowcaseSection";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { FeaturedProductsBand } from "@/components/home/FeaturedProductsBand";
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { LatestInsightsBand } from "@/components/home/LatestInsightsBand";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getPublicFaqs,
  getPublicTestimonials,
  getPublicWorkProjects,
} from "@/lib/public-db";
import { getPublicProducts } from "@/lib/public-products";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "UPSHIFT — One Vision. Three Ways to Move Business Forward",
  description:
    "UPSHIFT brings together three specialized divisions under one parent brand: UPSHIFT Studio (digital experiences), UPSHIFT Automate (workflow automation), and UPSHIFT AI (intelligent customer communication).",
  path: "/",
  keywords: [
    "UPSHIFT",
    "UPSHIFT Studio",
    "UPSHIFT Automate",
    "UPSHIFT AI",
    "website development",
    "workflow automation",
    "AI assistants",
    "digital business ecosystem",
  ],
});

export default async function HomePage() {
  const [projects, testimonials, products, faqItems] = await Promise.all([
    getPublicWorkProjects(),
    getPublicTestimonials(),
    getPublicProducts(),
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
      <ParentHeroSection />
      <CinematicScrollSection />
      <EcosystemGatewaySection />
      <ValuePropSection />
      <DivisionShowcaseSection />
      <SelectedWorkSection projects={projects} />
      <FeaturedProductsBand products={products} />
      <WhyChooseUsSection />
      <ProcessSection />
      <TestimonialsSection testimonials={testimonials} />
      <LatestInsightsBand />
      <FinalCtaSection />
    </>
  );
}
