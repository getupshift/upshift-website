import { AutomateServiceTemplate } from "@/components/automate/AutomateServiceTemplate";
import { automateServices } from "@/data/automate";
import { buildMetadata } from "@/lib/metadata";

const service = automateServices.find((s) => s.slug === "ai-chatbots")!;

export const metadata = buildMetadata({
  title: service.seoTitle,
  description: service.seoDescription,
  path: service.href,
  keywords: service.keywords,
});

export default function AiChatbotsPage() {
  return <AutomateServiceTemplate service={service} />;
}
