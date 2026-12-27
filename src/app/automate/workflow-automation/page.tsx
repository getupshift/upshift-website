import { AutomateServiceTemplate } from "@/components/automate/AutomateServiceTemplate";
import { automateServices } from "@/data/automate";
import { buildMetadata } from "@/lib/metadata";

const service = automateServices.find((s) => s.slug === "workflow-automation")!;

export const metadata = buildMetadata({
  title: service.seoTitle,
  description: service.seoDescription,
  path: service.href,
  keywords: service.keywords,
});

export default function WorkflowAutomationPage() {
  return <AutomateServiceTemplate service={service} />;
}
