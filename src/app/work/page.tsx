import { PageHeader } from "@/components/layout/PageHeader";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { getPublicWorkProjects } from "@/lib/public-db";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Work — Portfolio & Concept Studies",
  description:
    "Explore UPSHIFT client projects and demonstration concept studies across websites, branding, e-commerce, AI automation, CRM, and custom ERP software.",
  path: "/work",
});

export default async function WorkPage() {
  const projects = await getPublicWorkProjects();
  return (
    <>
      <PageHeader
        eyebrow="Portfolio"
        index="03"
        title="Built With Purpose. Designed to Perform."
        description="Explore published client work and demonstration concept studies illustrating our visual craft, systems thinking, and engineering direction."
      />
      <SelectedWorkSection showHeader={false} projects={projects} />
      <FinalCtaSection />
    </>
  );
}
