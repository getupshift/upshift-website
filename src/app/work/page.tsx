import { PageHeader } from "@/components/layout/PageHeader";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Work — Concept Studies",
  description:
    "Explore UPSHIFT demonstration concept studies across websites, branding, e-commerce, AI automation, CRM, and custom ERP software.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <>
      <PageHeader
        eyebrow="Portfolio"
        index="03"
        title="Built With Purpose. Designed to Perform."
        description="Explore demonstration concept studies illustrating our visual craft, systems thinking, and engineering direction. No fabricated client names or results—every concept is clearly labeled."
      />
      <SelectedWorkSection showHeader={false} />
      <FinalCtaSection />
    </>
  );
}
